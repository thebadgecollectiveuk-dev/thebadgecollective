/**
 * Product data layer.
 *
 * Single swap point for Stripe. In live mode (Stripe key set) the catalogue is
 * read from Stripe; in mock mode it falls back to the hardcoded starter array
 * below. The exported function signatures and the Product shape never change.
 */
import type Stripe from "stripe";

import { unstable_cache } from "next/cache";

import { stripe } from "./stripe";
import { brandForName } from "./brands";
import { GROUP_OVERRIDES, PRODUCT_PHOTOS } from "./product-photos";

/** A fixed quantity pack (e.g. 10 badges for £8.99). */
export type PackOption = {
  priceId: string;
  qty: number; // number of badges in this pack
  amount: number; // total price in pence
};

/** Per-badge "custom amount" option (e.g. £0.45/badge, minimum 101). */
export type CustomOption = {
  priceId: string;
  perBadge: number; // pence per badge
  minQty: number; // minimum quantity allowed
};

/** A fitment / size variant the customer must pick (e.g. 56mm vs 68mm). */
export type FitmentOption = {
  priceId: string;
  label: string; // e.g. "56mm"
  amount: number; // total price in pence
  stock: number;
  includes?: string; // what's in the box, for this fitment
};

export type Product = {
  id: string; // slug today, Stripe product id later e.g. "prod_..."
  priceId: string; // placeholder today, Stripe price id later e.g. "price_..."
  name: string;
  description: string;
  image: string; // primary image (first one)
  images?: string[]; // all images, for the product gallery
  unitAmount: number; // in pence, e.g. 2499 = £24.99
  goesUpTo?: number; // pence — set while on a "last chance" price, see src/lib/sale.ts
  currency: "gbp";
  stock: number; // 0 = out of stock
  brand?: string | null; // brand slug derived from the title, for filtering
  color?: string | null; // metadata `color` (or `colour`), used in the Google Shopping feed
  // Set by the Stripe product metadata `pricing`: "packs" (pack-size selector),
  // "fitment" (size/variant the customer must pick), otherwise single price.
  pricingMode?: "single" | "packs" | "fitment";
  packs?: PackOption[]; // only populated by getProduct() on the detail page
  custom?: CustomOption | null; // only populated by getProduct()
  fitments?: FitmentOption[]; // only populated by getProduct()
  // Trade (B2B) overrides from Stripe metadata — see src/lib/trade. Retail ignores these.
  tradeTier?: string | null; // metadata `trade_tier`
  tradePriceMeta?: number | null; // metadata `trade_price` (pence)
  tradeExclude?: boolean; // metadata `trade_exclude=true` (or `trade=false`) hides it from trade
  hidden?: boolean; // metadata `hide_from_shop=true` — stays active in Stripe (e.g. for payment links) but is hidden from the website
  // Variant grouping (Stripe metadata) — see src/lib/groups.ts. Products with no `group` are unaffected.
  group?: string | null; // metadata `group` — shared listing name
  groupSlug?: string | null; // metadata `group_slug` — listing URL slug
  groupOrder?: number | null; // metadata `group_order` — sorts variants
  options?: Record<string, string>; // any `opt_*` metadata key -> value (key without the "opt_" prefix)
};

const PRODUCTS: Product[] = [
  {
    id: "bmw-roundel-82mm",
    priceId: "price_mock_bmw_roundel",
    name: "BMW Roundel, 82mm",
    description:
      "The 82mm roundel for bonnet and boot, finished in deep enamel blue and white beneath a polished chrome ring. A clean fit for a wide range of BMW models from the 1990s onward.",
    image: "/products/bmw-roundel-82mm.jpg",
    unitAmount: 2499,
    currency: "gbp",
    stock: 7,
  },
  {
    id: "mercedes-bonnet-star",
    priceId: "price_mock_mercedes_star",
    name: "Mercedes-Benz Bonnet Star",
    description:
      "The upright three-pointed star for the bonnet, spring-mounted and weighted as the factory intended. Hand-polished to a mirror finish and ready to fit.",
    image: "/products/mercedes-bonnet-star.jpg",
    unitAmount: 3499,
    currency: "gbp",
    stock: 4,
  },
  {
    id: "audi-rings-gloss-black",
    priceId: "price_mock_audi_rings",
    name: "Audi Rings, Gloss Black",
    description:
      "Four interlocking rings refinished in gloss black for a quieter, modern grille. Supplied with fresh adhesive backing for a precise install.",
    image: "/products/audi-rings-gloss-black.jpg",
    unitAmount: 2999,
    currency: "gbp",
    stock: 0,
  },
  {
    id: "vw-grille-roundel",
    priceId: "price_mock_vw_roundel",
    name: "Volkswagen Grille Roundel",
    description:
      "The VW roundel for the front grille, restored from an original casting and re-chromed by hand. A faithful fit for Golf and Polo grilles.",
    image: "/products/vw-grille-roundel.jpg",
    unitAmount: 1999,
    currency: "gbp",
    stock: 12,
  },
  {
    id: "porsche-bonnet-crest",
    priceId: "price_mock_porsche_crest",
    name: "Porsche Bonnet Crest",
    description:
      "The Stuttgart crest in full enamel colour, raised and lacquered over a gold-tone base. A centrepiece for the bonnet, or refinished for wheel centres.",
    image: "/products/porsche-bonnet-crest.jpg",
    unitAmount: 5499,
    currency: "gbp",
    stock: 3,
  },
  {
    id: "ford-classic-oval",
    priceId: "price_mock_ford_oval",
    name: "Ford Classic Blue Oval",
    description:
      "The classic Ford oval in deep blue enamel, re-lacquered and polished to a period correct standard. Suits Escort, Capri and Cortina restorations.",
    image: "/products/ford-classic-oval.jpg",
    unitAmount: 1799,
    currency: "gbp",
    stock: 9,
  },
  {
    id: "bmw-m-emblem",
    priceId: "price_mock_bmw_m",
    name: "BMW M Emblem",
    description:
      "The M motorsport emblem in its three stripe colours, set behind a slim chrome surround. A small mark that says a great deal.",
    image: "/products/bmw-m-emblem.jpg",
    unitAmount: 2299,
    currency: "gbp",
    stock: 6,
  },
  {
    id: "mercedes-amg-badge",
    priceId: "price_mock_amg_badge",
    name: "Mercedes AMG Wing Badge",
    description:
      "The AMG wing badge for boot or grille, with crisp lettering on a brushed metal field. Restored from an original and ready to fit.",
    image: "/products/mercedes-amg-badge.jpg",
    unitAmount: 3999,
    currency: "gbp",
    stock: 5,
  },
];

/** Hand-picked ids shown in the home page "Featured" grid. */
const FEATURED_IDS = [
  "porsche-bonnet-crest",
  "bmw-roundel-82mm",
  "mercedes-bonnet-star",
  "ford-classic-oval",
];

/** Map a Stripe product (with an expanded default_price) to our Product shape. */
/** Read a stock value from metadata, accepting any capitalisation (stock/Stock/STOCK). */
function readStock(metadata: Stripe.Metadata, fallback = 0): number {
  const raw = metadata.stock ?? metadata.Stock ?? metadata.STOCK;
  if (raw == null) return fallback;
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

/** Collect variant option values from `opt_*` metadata keys (key without the prefix). */
function readOptions(metadata: Stripe.Metadata): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(metadata)) {
    if (k.startsWith("opt_") && typeof v === "string" && v.trim() !== "") {
      out[k.slice(4)] = v;
    }
  }
  return out;
}

function fromStripe(p: Stripe.Product): Product {
  const price = p.default_price as Stripe.Price | null;
  const photos = PRODUCT_PHOTOS[p.id] ?? p.images ?? [];
  return {
    id: p.id,
    priceId: price?.id ?? "",
    name: p.name,
    description: p.description ?? "",
    image: photos[0] ?? "/products/placeholder.jpg",
    images: photos,
    unitAmount: price?.unit_amount ?? 0,
    currency: "gbp",
    stock: readStock(p.metadata),
    brand: brandForName(p.name),
    color: p.metadata.color || p.metadata.colour || p.metadata.Colour || null,
    tradeTier: p.metadata.trade_tier || null,
    tradePriceMeta: p.metadata.trade_price ? Number(p.metadata.trade_price) : null,
    tradeExclude: p.metadata.trade_exclude === "true" || p.metadata.trade === "false",
    hidden: p.metadata.hide_from_shop === "true",
    group: p.metadata.group || null,
    groupSlug: p.metadata.group_slug || null,
    groupOrder:
      p.metadata.group_order && p.metadata.group_order.trim() !== ""
        ? Number(p.metadata.group_order)
        : null,
    options: readOptions(p.metadata),
    ...GROUP_OVERRIDES[p.id],
    pricingMode:
      p.metadata.pricing === "packs"
        ? "packs"
        : p.metadata.pricing === "fitment"
          ? "fitment"
          : "single",
  };
}

// Cache the active-product list for 60s so pages that render per request
// (e.g. the shop grid, which reads the brand from the URL) don't hit Stripe on
// every view. Dashboard edits still appear within a minute.
const cachedActiveProducts = stripe
  ? unstable_cache(
      async () =>
        (
          await stripe!.products.list({
            active: true,
            expand: ["data.default_price"],
            limit: 100,
          })
        ).data,
      ["shop-active-products"],
      { revalidate: 60 },
    )
  : null;

/** Return all active products. Reads Stripe in live mode, mock data otherwise. */
export async function getProducts(): Promise<Product[]> {
  if (!cachedActiveProducts) return PRODUCTS;

  try {
    const data = await cachedActiveProducts();
    // Only sellable products (those with a usable price).
    return data
      .map(fromStripe)
      .filter((p) => p.priceId && p.unitAmount > 0 && !p.hidden);
  } catch (err) {
    // Never let a Stripe error crash the build or the page. Log it and show an
    // empty catalogue; it self-heals on the next revalidation once Stripe is
    // reachable / the key is valid.
    console.error("Failed to load products from Stripe:", err);
    return [];
  }
}

/** Return a single product by id, or null. Reads Stripe in live mode. */
export async function getProduct(id: string): Promise<Product | null> {
  if (!stripe) {
    return PRODUCTS.find((product) => product.id === id) ?? null;
  }

  try {
    const p = await stripe.products.retrieve(id, {
      expand: ["default_price"],
    });
    if (!p.active) return null;
    const product = fromStripe(p);
    // Hidden-from-shop items (e.g. postage products kept for payment links) 404 on the site.
    if (product.hidden) return null;

    // For pack products, load every active price and build the tier list.
    if (product.pricingMode === "packs") {
      const prices = await stripe.prices.list({
        product: id,
        active: true,
        limit: 100,
      });
      const packs: PackOption[] = [];
      let custom: CustomOption | null = null;
      for (const pr of prices.data) {
        if (pr.currency !== "gbp" || !pr.unit_amount) continue;
        const tag = pr.metadata.badge_qty;
        if (!tag) continue;
        if (tag === "custom") {
          custom = {
            priceId: pr.id,
            perBadge: pr.unit_amount,
            minQty: Number(pr.metadata.min_qty ?? 1),
          };
        } else {
          const qty = Number(tag);
          if (qty > 0) packs.push({ priceId: pr.id, qty, amount: pr.unit_amount });
        }
      }
      packs.sort((a, b) => a.qty - b.qty);
      product.packs = packs;
      product.custom = custom;
      // "From" price = the smallest pack.
      if (packs.length > 0) {
        product.unitAmount = packs[0].amount;
        product.priceId = packs[0].priceId;
      }
    }

    // For fitment products, load the size variants (e.g. 56mm / 68mm).
    if (product.pricingMode === "fitment") {
      const prices = await stripe.prices.list({
        product: id,
        active: true,
        limit: 100,
      });
      const fitments: FitmentOption[] = [];
      for (const pr of prices.data) {
        if (pr.currency !== "gbp" || !pr.unit_amount) continue;
        const label = pr.metadata.fitment;
        if (!label) continue;
        fitments.push({
          priceId: pr.id,
          label,
          amount: pr.unit_amount,
          stock: readStock(pr.metadata, product.stock),
          includes: pr.metadata.includes ?? undefined,
        });
      }
      fitments.sort((a, b) => parseInt(a.label) - parseInt(b.label));
      product.fitments = fitments;
      if (fitments.length > 0) {
        product.unitAmount = fitments[0].amount;
        product.priceId = fitments[0].priceId;
      }
    }

    return product;
  } catch {
    return null;
  }
}

/** Return the hand-picked featured products, in display order. */
export async function getFeaturedProducts(): Promise<Product[]> {
  const products = await getProducts();
  const picked = FEATURED_IDS.map((id) =>
    products.find((p) => p.id === id),
  ).filter((p): p is Product => Boolean(p));
  // In live mode the mock slugs won't match Stripe ids, so fall back to the
  // first few products to keep the home page populated.
  return picked.length > 0 ? picked : products.slice(0, 4);
}
