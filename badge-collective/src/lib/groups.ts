/**
 * Variant grouping — pure helpers (no server deps, safe in client components).
 *
 * A Stripe product becomes one variant of a shared listing when it carries the
 * `group` metadata key. Option types are generic: any `opt_*` metadata key is an
 * option dimension (opt_size -> "Size", opt_colour -> "Colour", opt_model ->
 * "Model", opt_brand -> "Brand", etc.). Everything is derived from the products;
 * products with no `group` are returned untouched, so the shop is unchanged when
 * the metadata is absent.
 */
import type { Product } from "./products";
import { brandForName } from "./brands";
import { FIRST_IN_BRAND, GROUP_COVERS } from "./product-photos";

// Preferred display order for option rows; anything else falls after, A–Z.
const OPTION_ORDER = ["size", "colour", "style", "model", "brand"];

export function optionLabel(type: string): string {
  return type.charAt(0).toUpperCase() + type.slice(1);
}

export function orderedOptionTypes(types: string[]): string[] {
  return [...types].sort((a, b) => {
    const ia = OPTION_ORDER.indexOf(a);
    const ib = OPTION_ORDER.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
  });
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function optVal(p: Product, type: string): string | null {
  return p.options?.[type] ?? null;
}

export function groupSlugOf(p: Product): string {
  return p.groupSlug || (p.group ? slugify(p.group) : "");
}

export type ProductGroup = {
  slug: string;
  name: string;
  brands: string[]; // brand slugs any variant belongs to
  variants: Product[]; // sorted by group_order, then price, then name
  optionTypes: string[]; // types with 2+ values, in display order
  valuesByType: Record<string, string[]>; // every type -> its distinct values (in group_order)
  fromPrice: number; // lowest variant price (pence)
  samePrice: boolean; // every variant the same price
  cover: string | null; // front photo from GROUP_COVERS, if set
  image: string; // the cover, else first in-stock variant's image (else first)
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
  for (const v of values) if (v && !out.includes(v)) out.push(v);
  return out;
}

function toGroup(slug: string, variantsIn: Product[]): ProductGroup {
  const variants = [...variantsIn].sort(sortVariants);
  const first = variants[0];
  const inStock = variants.find((v) => v.stock > 0);

  const typeSet = new Set<string>();
  for (const v of variants) for (const k of Object.keys(v.options ?? {})) typeSet.add(k);
  const valuesByType: Record<string, string[]> = {};
  for (const t of typeSet) valuesByType[t] = uniqueInOrder(variants.map((v) => optVal(v, t)));
  const optionTypes = orderedOptionTypes(
    [...typeSet].filter((t) => valuesByType[t].length > 1),
  );

  return {
    slug,
    name: first.group || first.name,
    brands: uniqueInOrder(variants.map((v) => v.brand)),
    variants,
    optionTypes,
    valuesByType,
    fromPrice: Math.min(...variants.map((v) => v.unitAmount)),
    samePrice: new Set(variants.map((v) => v.unitAmount)).size === 1,
    cover: GROUP_COVERS[slug] ?? null,
    image: GROUP_COVERS[slug] ?? (inStock ?? first).image,
    anyInStock: variants.some((v) => v.stock > 0),
  };
}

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
  // Move pinned listings to just before the first other listing of their brand.
  // Last to first, so the first one in the list ends up in front.
  for (const key of [...FIRST_IN_BRAND].reverse()) {
    const from = out.findIndex((l) => (l.kind === "group" ? l.group.slug : l.product.id) === key);
    if (from < 0) continue;
    const brands = listingBrands(out[from]);
    const to = out.findIndex((l) => listingBrands(l).some((b) => brands.includes(b)));
    if (to < from) out.splice(to, 0, ...out.splice(from, 1));
  }
  // Valve caps always go last, on the full shop page and in every brand.
  const isValveCap = (l: ShopListing) =>
    /valve cap/i.test(l.kind === "group" ? l.group.name : l.product.name);
  return [...out.filter((l) => !isValveCap(l)), ...out.filter(isValveCap)];
}

/** Brand slugs a listing belongs to (a group spans all its variants' brands). */
export function listingBrands(listing: ShopListing): string[] {
  return listing.kind === "group"
    ? listing.group.brands
    : listing.product.brand
      ? [listing.product.brand]
      : [];
}

export function listingInBrand(listing: ShopListing, brand: string): boolean {
  return listingBrands(listing).includes(brand);
}

/** Lowercased text used to match a listing against a search query. */
export function listingSearchText(listing: ShopListing): string {
  if (listing.kind === "single") {
    const p = listing.product;
    return [p.name, p.brand].filter(Boolean).join(" ").toLowerCase();
  }
  const g = listing.group;
  const optionValues = Object.values(g.valuesByType).flat();
  return [g.name, ...g.brands, ...g.variants.map((v) => v.name), ...optionValues]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

/** URL query string (slugified values) that selects a variant, e.g. "?size=56mm&style=50th-anniversary". */
export function variantQuery(v: Product): string {
  const params = new URLSearchParams();
  for (const t of orderedOptionTypes(Object.keys(v.options ?? {}))) {
    const val = optVal(v, t);
    if (val) params.set(t, slugify(val));
  }
  const s = params.toString();
  return s ? `?${s}` : "";
}

/** Match a slugified URL value back to the real option value. */
export function valueFromSlug(values: string[], slug: string): string | undefined {
  return values.find((v) => slugify(v) === slug);
}

/** Short hint like "2 sizes · 2 styles" for a group card. */
export function groupHint(g: ProductGroup): string {
  const parts = g.optionTypes.map(
    (t) => `${g.valuesByType[t].length} ${optionLabel(t).toLowerCase()}s`,
  );
  if (parts.length === 0) parts.push(`${g.variants.length} options`);
  return parts.join(" · ");
}
