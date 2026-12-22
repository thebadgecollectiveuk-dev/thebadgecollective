/**
 * Product photos kept in this repo (public/products/photos) instead of Stripe.
 *
 * PRODUCT_PHOTOS replaces a product's Stripe photos, keyed by Stripe product id.
 * GROUP_COVERS sets the front photo of a grouped listing (shop card, and the
 * listing page until a size is picked), keyed by group slug.
 * Remove an entry to go back to the photos set in Stripe.
 */
const DIR = "/products/photos";

export const PRODUCT_PHOTOS: Record<string, string[]> = {
  // BMW Centre Caps
  prod_V1XsOVwieb931r: [`${DIR}/bmw-centre-caps-68mm.jpg`],
  prod_V1vYWX8ka5Ftgm: [`${DIR}/bmw-centre-caps-56mm.jpg`],
  // BMW Floating Centre Caps, 50th Anniversary, 56mm
  prod_VZrltOWaJGayiq: [`${DIR}/bmw-floating-50th-56mm.jpg`],
  // BMW M Sport Wing Badges
  prod_V1ZQV3q6GifIgb: [`${DIR}/bmw-m-sport-wing-badges-45x15-silver.jpg`],
  prod_V1ZLeKOhK24mhW: [`${DIR}/bmw-m-sport-wing-badges-45x15-black.jpg`],
  prod_V1ZOQnj367xeao: [`${DIR}/bmw-m-sport-wing-badges-55x20-black.jpg`],
  prod_V1ZS3nS3FY8l8l: [`${DIR}/bmw-m-sport-wing-badges-55x20-silver.jpg`],
  // Mercedes-Benz Centre Caps, 75mm
  prod_V1XwTFOfTmv7LY: [`${DIR}/mercedes-centre-caps-75mm-black.jpg`],
  prod_V1Xxn1rz4Sbin3: [`${DIR}/mercedes-centre-caps-75mm-blue.jpg`],
};

export const GROUP_COVERS: Record<string, string> = {
  "bmw-centre-caps": `${DIR}/bmw-centre-caps-68mm-and-56mm.jpg`,
  "bmw-m-sport-wing-badges": `${DIR}/bmw-m-sport-wing-badges-all.jpg`,
  "mercedes-centre-caps-75mm": `${DIR}/mercedes-centre-caps-75mm-both.jpg`,
};

/** Grouped listings (by slug) shown ahead of everything else from the same brand. */
export const FIRST_IN_BRAND: string[] = ["mercedes-centre-caps-75mm"];

/**
 * Grouping kept in code: replaces the group / opt_* metadata set in Stripe for
 * these products. The old black-only and silver-only listings redirect to the
 * combined one (see next.config.ts).
 */
export type GroupOverride = {
  group: string;
  groupSlug: string;
  groupOrder: number;
  options: Record<string, string>;
};

const wingBadge = (groupOrder: number, option: string): GroupOverride => ({
  group: "BMW M Sport Wing Badges — Black / Silver",
  groupSlug: "bmw-m-sport-wing-badges",
  groupOrder,
  options: { option },
});

export const GROUP_OVERRIDES: Record<string, GroupOverride | undefined> = {
  prod_V1ZQV3q6GifIgb: wingBadge(1, "45×15mm Silver"),
  prod_V1ZLeKOhK24mhW: wingBadge(2, "45×15mm Black"),
  prod_V1ZOQnj367xeao: wingBadge(3, "55×20mm Black"),
  prod_V1ZS3nS3FY8l8l: wingBadge(4, "55×20mm Silver"),
};
