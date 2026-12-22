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
  // Audi Centre Caps
  prod_VZrlMpjCHfT4A2: [`${DIR}/audi-centre-caps-60mm-black.jpg`],
  prod_VZrlQiqEZpuGMw: [`${DIR}/audi-centre-caps-60mm-grey.jpg`],
  prod_V1vo9CUYsOqMoJ: [`${DIR}/audi-centre-caps-61mm-black.jpg`],
  prod_V1vqLcIlPWaAPp: [`${DIR}/audi-centre-caps-61mm-grey.jpg`],
  prod_V1vihEN4xyngah: [`${DIR}/audi-centre-caps-69mm-black.jpg`],
  prod_V1vkRe4G6D7az9: [`${DIR}/audi-centre-caps-69mm-grey.jpg`],
  // Porsche Centre Caps, 75mm
  prod_VO3x3DhUyZa6qF: [`${DIR}/porsche-centre-caps-75mm-black.jpg`],
  prod_VO402v7LsRdMfZ: [`${DIR}/porsche-centre-caps-75mm-silver.jpg`],
  prod_VO41l2JlDWOj5I: [`${DIR}/porsche-centre-caps-75mm-grey.jpg`],
  // Volkswagen Centre Caps
  prod_VrDmVBn0yryaxv: [`${DIR}/vw-centre-caps-56mm.jpg`],
  prod_VO4DxPC3jhST4R: [`${DIR}/vw-centre-caps-65mm.jpg`],
  prod_VZrlrjcuIoUbyj: [
    `${DIR}/vw-centre-caps-60mm-blue-silver.jpg`,
    `${DIR}/vw-centre-caps-60mm-blue-silver-parts.jpg`,
  ],
  // Land Rover Centre Caps, 63mm
  prod_V1vfOyDoWQzHxH: [`${DIR}/land-rover-centre-caps-63mm-black-silver-rim.jpg`],
  prod_VrDtQS99DPIQWn: [`${DIR}/land-rover-centre-caps-63mm-black.jpg`],
  prod_VrDtizFidMGJ28: [`${DIR}/land-rover-centre-caps-63mm-black-green-oval-silver-rim.jpg`],
  prod_VrDtzf5dHWR84o: [`${DIR}/land-rover-centre-caps-63mm-black-dark-green-oval.jpg`],
  prod_VrDtryEYsiqQWG: [`${DIR}/land-rover-centre-caps-63mm-silver.jpg`],
  prod_VrDtuCogAfGMw8: [`${DIR}/land-rover-centre-caps-63mm-silver-black-oval.jpg`],
  prod_VrDts5HnRDVg7y: [`${DIR}/land-rover-centre-caps-63mm-silver-green-oval.jpg`],
  prod_VrDt7b1UKqGoBk: [`${DIR}/land-rover-centre-caps-63mm-silver-green-gold-oval.jpg`],
  // Ford Centre Caps, 54mm
  prod_VZrltRimY9tNmE: [`${DIR}/ford-centre-caps-54mm-blue.jpg`],
  prod_VZrlVWOpftgR5i: [`${DIR}/ford-centre-caps-54mm-black.jpg`],
  prod_VZrllRkp0aDkkK: [`${DIR}/ford-centre-caps-54mm-navy-silver.jpg`],
  // Jaguar Centre Caps, 59mm
  prod_VZrlMhO3dtCByE: [`${DIR}/jaguar-centre-caps-59mm-blue.jpg`],
  prod_VZrlp505wa9zmf: [`${DIR}/jaguar-centre-caps-59mm-black.jpg`],
  prod_VZrlsis9sBKqqm: [`${DIR}/jaguar-centre-caps-59mm-green.jpg`],
  prod_VZrlNjIVcyLsRk: [`${DIR}/jaguar-centre-caps-59mm-red.jpg`],
};

export const GROUP_COVERS: Record<string, string> = {
  "bmw-centre-caps": `${DIR}/bmw-centre-caps-68mm-and-56mm.jpg`,
  "bmw-m-sport-wing-badges": `${DIR}/bmw-m-sport-wing-badges-all.jpg`,
  "mercedes-centre-caps-75mm": `${DIR}/mercedes-centre-caps-75mm-both.jpg`,
  "audi-centre-caps": `${DIR}/audi-centre-caps-all.jpg`,
  "porsche-centre-caps-75mm": `${DIR}/porsche-centre-caps-75mm-all.jpg`,
  "vw-centre-caps": `${DIR}/vw-centre-caps-65mm-and-56mm.jpg`,
  "land-rover-centre-caps-63mm": `${DIR}/land-rover-centre-caps-63mm-all.jpg`,
  "ford-centre-caps-54mm": `${DIR}/ford-centre-caps-54mm-all.jpg`,
  "jaguar-centre-caps-59mm": `${DIR}/jaguar-centre-caps-59mm-all.jpg`,
};

/**
 * Listings shown ahead of everything else from the same brand, in this order.
 * Use the group slug, or the Stripe product id for an ungrouped product.
 */
export const FIRST_IN_BRAND: string[] = [
  "bmw-floating-centre-caps",
  "bmw-floating-50th",
  "bmw-centre-caps",
  "bmw-centre-caps-50th",
  "bmw-m-sport-wing-badges",
  "prod_Ujfm9elyqm6tcJ", // M Sport wheel badges 17x9mm
  "prod_V9ixZJXmpMyeLb", // BMW wheel refresh bundle
  "mercedes-centre-caps-75mm",
  "audi-centre-caps",
  "porsche-centre-caps-75mm",
  "prod_VO4LtesSrUQLkw", // Porsche keyring, ahead of the valve caps
  "vw-centre-caps",
  "land-rover-centre-caps-63mm",
  "ford-centre-caps-54mm",
  "jaguar-centre-caps-59mm",
];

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

const audiCap = (groupOrder: number, size: string, colour: string): GroupOverride => ({
  group: "Audi Centre Caps | Set of 4",
  groupSlug: "audi-centre-caps",
  groupOrder,
  options: { size, colour },
});

const porscheCap = (groupOrder: number, colour: string): GroupOverride => ({
  group: "75mm Porsche Centre Caps | Set of 4",
  groupSlug: "porsche-centre-caps-75mm",
  groupOrder,
  options: { colour },
});

const vwCap = (groupOrder: number, size: string): GroupOverride => ({
  group: "Centre Caps for Volkswagen | Set of 4",
  groupSlug: "vw-centre-caps",
  groupOrder,
  options: { size },
});

const landRoverCap = (groupOrder: number, colour: string): GroupOverride => ({
  group: "63mm Land Rover Centre Caps | Set of 4",
  groupSlug: "land-rover-centre-caps-63mm",
  groupOrder,
  options: { colour },
});

const fordCap = (groupOrder: number, colour: string): GroupOverride => ({
  group: "54mm Ford Centre Caps | Set of 4",
  groupSlug: "ford-centre-caps-54mm",
  groupOrder,
  options: { colour },
});

const jaguarCap = (groupOrder: number, colour: string): GroupOverride => ({
  group: "59mm Jaguar Centre Caps | Set of 4",
  groupSlug: "jaguar-centre-caps-59mm",
  groupOrder,
  options: { colour },
});

export const GROUP_OVERRIDES: Record<string, GroupOverride | undefined> = {
  prod_V1ZQV3q6GifIgb: wingBadge(1, "45×15mm Silver"),
  prod_V1ZLeKOhK24mhW: wingBadge(2, "45×15mm Black"),
  prod_V1ZOQnj367xeao: wingBadge(3, "55×20mm Black"),
  prod_V1ZS3nS3FY8l8l: wingBadge(4, "55×20mm Silver"),
  prod_VZrlMpjCHfT4A2: audiCap(1, "60mm", "Black"),
  prod_VZrlQiqEZpuGMw: audiCap(2, "60mm", "Grey"),
  prod_V1vo9CUYsOqMoJ: audiCap(3, "61mm", "Black"),
  prod_V1vqLcIlPWaAPp: audiCap(4, "61mm", "Grey"),
  prod_V1vihEN4xyngah: audiCap(5, "69mm", "Black"),
  prod_V1vkRe4G6D7az9: audiCap(6, "69mm", "Grey"),
  prod_VO3x3DhUyZa6qF: porscheCap(1, "Black"),
  prod_VO402v7LsRdMfZ: porscheCap(2, "Silver"),
  prod_VO41l2JlDWOj5I: porscheCap(3, "Grey"),
  prod_VrDmVBn0yryaxv: vwCap(1, "56mm"),
  prod_VO4DxPC3jhST4R: vwCap(2, "65mm"),
  prod_V1vfOyDoWQzHxH: landRoverCap(1, "Black with Silver Rim"),
  prod_VrDtQS99DPIQWn: landRoverCap(2, "Black"),
  prod_VrDtizFidMGJ28: landRoverCap(3, "Black with Green Oval & Silver Rim"),
  prod_VrDtzf5dHWR84o: landRoverCap(4, "Black with Dark Green Oval"),
  prod_VrDtryEYsiqQWG: landRoverCap(5, "Silver"),
  prod_VrDtuCogAfGMw8: landRoverCap(6, "Silver with Black Oval"),
  prod_VrDts5HnRDVg7y: landRoverCap(7, "Silver with Green Oval"),
  prod_VrDt7b1UKqGoBk: landRoverCap(8, "Silver with Dark Green & Gold Oval"),
  prod_VZrltRimY9tNmE: fordCap(1, "Blue"),
  prod_VZrlVWOpftgR5i: fordCap(2, "Black"),
  prod_VZrllRkp0aDkkK: fordCap(3, "Navy & Silver"),
  prod_VZrlMhO3dtCByE: jaguarCap(1, "Blue"),
  prod_VZrlp505wa9zmf: jaguarCap(2, "Black"),
  prod_VZrlsis9sBKqqm: jaguarCap(3, "Green"),
  prod_VZrlNjIVcyLsRk: jaguarCap(4, "Red"),
};
