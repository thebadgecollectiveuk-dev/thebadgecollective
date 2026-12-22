/**
 * Takes sold items off the stock numbers in Stripe once an order is paid.
 * Called by the Stripe webhook. Covers shop orders, trade orders, badge packs,
 * the BMW bundle, and payment links that use a shop product.
 *
 * Safe to run twice for the same order: the checkout session is marked when
 * done, and each update carries an idempotency key tied to the order.
 */
import type Stripe from "stripe";

const DONE = "stock_updated";

/** Set on trade line items, which use one-off products rather than the shop's own. */
export const SHOP_PRODUCT_KEY = "shop_product_id";

const CAPS_56 = "prod_V1vYWX8ka5Ftgm";
const CAPS_68 = "prod_V1XsOVwieb931r";
const WHEEL_BADGES = "prod_Ujfm9elyqm6tcJ";

/** What each bundle option uses up, keyed by bundle product id then fitment. */
const BUNDLES: Record<string, Record<string, { caps: string; badges: number }>> = {
  prod_V9ixZJXmpMyeLb: {
    "56mm": { caps: CAPS_56, badges: 5 },
    "68mm": { caps: CAPS_68, badges: 5 },
  },
};

/** The metadata key holding stock (older products use "Stock"), or null if untracked. */
function stockKey(metadata: Stripe.Metadata): string | null {
  return ["stock", "Stock", "STOCK"].find((k) => metadata[k] != null) ?? null;
}

async function withRetry<T>(run: () => Promise<T>): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await run();
    } catch (err) {
      if (attempt >= 3) throw err;
      await new Promise((r) => setTimeout(r, 300 * attempt));
    }
  }
}

export async function takeStockForOrder(stripe: Stripe, sessionId: string): Promise<void> {
  const session = await withRetry(() => stripe.checkout.sessions.retrieve(sessionId));
  if (session.metadata?.[DONE]) return;

  const items = await withRetry(() =>
    stripe.checkout.sessions.listLineItems(sessionId, {
      limit: 100,
      expand: ["data.price.product"],
    }),
  );

  // Work out how many of each product (and bundle option) were sold.
  const sold = new Map<string, number>();
  const bundleSold = new Map<string, number>(); // price id -> bundles
  const add = (m: Map<string, number>, k: string, n: number) => m.set(k, (m.get(k) ?? 0) + n);

  for (const item of items.data) {
    const price = item.price;
    const product = price?.product;
    if (!price || !product || typeof product === "string" || product.deleted) continue;
    const qty = item.quantity ?? 1;

    const bundle = BUNDLES[product.id]?.[price.metadata.fitment ?? ""];
    if (bundle) {
      add(bundleSold, price.id, qty);
      add(sold, bundle.caps, qty);
      add(sold, WHEEL_BADGES, qty * bundle.badges);
      continue;
    }
    // Packs: "25" means 25 badges per pack; "custom" is already per badge.
    const perPack = Number(price.metadata.badge_qty);
    add(sold, product.metadata[SHOP_PRODUCT_KEY] || product.id, perPack > 0 ? qty * perPack : qty);
  }

  const left = new Map<string, number>();
  let failed = false;

  for (const [id, qty] of sold) {
    try {
      const product = await withRetry(() => stripe.products.retrieve(id));
      const key = stockKey(product.metadata);
      if (!key) continue; // not a stock item, e.g. postage
      const now = Number(product.metadata[key]);
      if (!Number.isFinite(now)) continue;
      const next = Math.max(0, now - qty);
      await withRetry(() =>
        stripe.products.update(
          id,
          { metadata: { [key]: String(next) } },
          { idempotencyKey: `stock-${sessionId}-${id}` },
        ),
      );
      left.set(id, next);
      console.log(`[stock] ${product.name}: ${now} -> ${next}`);
    } catch (err) {
      failed = true;
      console.error(`[stock] Could not update ${id} for ${sessionId} (sold ${qty}):`, err);
    }
  }

  // Never let a bundle option show more than there are caps to make it.
  for (const [bundleId, options] of Object.entries(BUNDLES)) {
    if (bundleSold.size === 0 && !Object.values(options).some((o) => left.has(o.caps))) continue;
    try {
      const prices = await withRetry(() =>
        stripe.prices.list({ product: bundleId, active: true, limit: 100 }),
      );
      let total = 0;
      for (const p of prices.data) {
        const option = options[p.metadata.fitment ?? ""];
        if (!option) continue;
        const now = Number(p.metadata.stock ?? 0);
        const next = Math.max(
          0,
          Math.min(now - (bundleSold.get(p.id) ?? 0), left.get(option.caps) ?? Infinity),
        );
        total += next;
        if (next !== now) {
          await withRetry(() =>
            stripe.prices.update(
              p.id,
              { metadata: { stock: String(next) } },
              { idempotencyKey: `stock-${sessionId}-${p.id}` },
            ),
          );
        }
      }
      await withRetry(() =>
        stripe.products.update(bundleId, { metadata: { stock: String(total) } }),
      );
    } catch (err) {
      failed = true;
      console.error(`[stock] Could not update bundle ${bundleId} for ${sessionId}:`, err);
    }
  }

  await withRetry(() =>
    stripe.checkout.sessions.update(sessionId, {
      metadata: { [DONE]: failed ? "partly - check stock" : "yes" },
    }),
  );
}
