/**
 * Trade listings — the main shop's listings (same grouping, photos and order),
 * limited to products with a trade price. Valve caps, keyrings, boot badges,
 * M Sport badges and bundles are kept out by `trade_exclude` in Stripe.
 */
import type { Product } from "@/lib/products";
import { shopListings, type ShopListing } from "@/lib/groups";
import { tradeInfoFor } from "./pricing";

export function tradeListings(products: Product[]): ShopListing[] {
  const eligible = products.filter((p) => tradeInfoFor(p).eligible);
  return shopListings(eligible).map((l) =>
    // A group with only one trade option is shown as that single product.
    l.kind === "group" && l.group.variants.length === 1
      ? { kind: "single", product: l.group.variants[0] }
      : l,
  );
}
