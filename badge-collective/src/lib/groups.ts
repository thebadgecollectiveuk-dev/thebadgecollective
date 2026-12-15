/**
 * Variant grouping — pure helpers (no server deps, safe in client components).
 *
 * A Stripe product becomes one variant of a shared listing when it carries the
 * `group` metadata key (see src/lib/products.ts for how the keys are read).
 * Everything here is derived from an array of Products; products with no
 * `group` are returned untouched as individual listings, so the shop behaves
 * exactly as before when the metadata is absent.
 */
import type { Product } from "./products";
import { brandForName } from "./brands";

export type OptionType = "size" | "colour" | "style";

/** The three option dimensions a variant can carry, in display order. */
export const OPTION_TYPES: OptionType[] = ["size", "colour", "style"];

export function optionValue(p: Product, type: OptionType): string | null {
  if (type === "size") return p.optSize ?? null;
  if (type === "colour") return p.optColour ?? null;
  return p.optStyle ?? null;
}

/** URL query key for an option type (e.g. "size" -> "size", "colour" -> "colour"). */
export const OPTION_PARAM: Record<OptionType, string> = {
  size: "size",
  colour: "colour",
  style: "style",
};

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** The slug used to address a product's group (metadata or derived from the name). */
export function groupSlugOf(p: Product): string {
  return p.groupSlug || (p.group ? slugify(p.group) : "");
}

export type ProductGroup = {
  slug: string;
  name: string;
  brand: string | null;
  variants: Product[]; // sorted (group_order, then price)
  sizes: string[];
  colours: string[];
  styles: string[];
  fromPrice: number; // lowest variant price, pence
  image: string; // first in-stock variant's image (else first variant's)
  anyInStock: boolean;
};

function sortVariants(a: Product, b: Product): number {
  const ao = a.groupOrder ?? Number.POSITIVE_INFINITY;
  const bo = b.groupOrder ?? Number.POSITIVE_INFINITY;
  if (ao !== bo) return ao - bo;
  if (a.unitAmount !== b.unitAmount) return a.unitAmount - b.unitAmount;
  return a.name.localeCompare(b.name);
}

function uniqueInOrder(values: (string | null | undefined)[]): string[] {
  const out: string[] = [];
  for (const v of values) {
    if (v && !out.includes(v)) out.push(v);
  }
  return out;
}

function toGroup(slug: string, variantsIn: Product[]): ProductGroup {
  const variants = [...variantsIn].sort(sortVariants);
  const first = variants[0];
  const inStock = variants.find((v) => v.stock > 0);
  return {
    slug,
    name: first.group || first.name,
    brand: brandForName(first.group || first.name) ?? first.brand ?? null,
    variants,
    sizes: uniqueInOrder(variants.map((v) => v.optSize)),
    colours: uniqueInOrder(variants.map((v) => v.optColour)),
    styles: uniqueInOrder(variants.map((v) => v.optStyle)),
    fromPrice: Math.min(...variants.map((v) => v.unitAmount)),
    image: (inStock ?? first).image,
    anyInStock: variants.some((v) => v.stock > 0),
  };
}

/** Split products into grouped listings and ungrouped singles. */
export function buildGroups(products: Product[]): {
  groups: ProductGroup[];
  singles: Product[];
} {
  const bySlug = new Map<string, Product[]>();
  const singles: Product[] = [];
  for (const p of products) {
    if (p.group) {
      const slug = groupSlugOf(p);
      const arr = bySlug.get(slug) ?? [];
      arr.push(p);
      bySlug.set(slug, arr);
    } else {
      singles.push(p);
    }
  }
  const groups: ProductGroup[] = [];
  for (const [slug, variants] of bySlug) groups.push(toGroup(slug, variants));
  return { groups, singles };
}

export type ShopListing =
  | { kind: "single"; product: Product }
  | { kind: "group"; group: ProductGroup };

/** One entry per listing (group or single), in the products' original order. */
export function shopListings(products: Product[]): ShopListing[] {
  const { groups } = buildGroups(products);
  const bySlug = new Map(groups.map((g) => [g.slug, g]));
  const seen = new Set<string>();
  const out: ShopListing[] = [];
  for (const p of products) {
    if (p.group) {
      const slug = groupSlugOf(p);
      if (seen.has(slug)) continue;
      seen.add(slug);
      const g = bySlug.get(slug);
      if (g) out.push({ kind: "group", group: g });
    } else {
      out.push({ kind: "single", product: p });
    }
  }
  return out;
}

/** Brand slug for filtering a listing in the shop. */
export function listingBrand(listing: ShopListing): string | null {
  return listing.kind === "group"
    ? listing.group.brand
    : listing.product.brand ?? null;
}

/** Lowercased text used to match a listing against a search query. */
export function listingSearchText(listing: ShopListing): string {
  if (listing.kind === "single") {
    const p = listing.product;
    return [p.name, p.brand].filter(Boolean).join(" ").toLowerCase();
  }
  const g = listing.group;
  return [
    g.name,
    g.brand,
    ...g.variants.map((v) => v.name),
    ...g.sizes,
    ...g.colours,
    ...g.styles,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

/** The option values a variant carries, keyed by type (only the ones it has). */
export function variantSelection(v: Product): Partial<Record<OptionType, string>> {
  const sel: Partial<Record<OptionType, string>> = {};
  if (v.optSize) sel.size = v.optSize;
  if (v.optColour) sel.colour = v.optColour;
  if (v.optStyle) sel.style = v.optStyle;
  return sel;
}

/** URL query string (e.g. "?size=55x20mm&colour=Black") selecting a variant. */
export function variantQuery(v: Product): string {
  const params = new URLSearchParams();
  const sel = variantSelection(v);
  for (const t of OPTION_TYPES) {
    if (sel[t]) params.set(OPTION_PARAM[t], sel[t] as string);
  }
  const s = params.toString();
  return s ? `?${s}` : "";
}

/** Which option types a group actually varies on (has >1 value). */
export function groupOptionTypes(g: ProductGroup): OptionType[] {
  const present: OptionType[] = [];
  if (g.sizes.length > 0) present.push("size");
  if (g.colours.length > 0) present.push("colour");
  if (g.styles.length > 0) present.push("style");
  return present;
}

/** Short hint like "2 sizes · 2 colours" for a group card. */
export function groupHint(g: ProductGroup): string {
  const parts: string[] = [];
  if (g.sizes.length > 1) parts.push(`${g.sizes.length} sizes`);
  if (g.colours.length > 1) parts.push(`${g.colours.length} colours`);
  if (g.styles.length > 1) parts.push(`${g.styles.length} styles`);
  if (parts.length === 0) parts.push(`${g.variants.length} options`);
  return parts.join(" · ");
}
