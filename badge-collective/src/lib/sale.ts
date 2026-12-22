/**
 * "Last chance" prices on the main shop, until the end of 31 December 2026.
 *
 * Each product's default Stripe price stays at the new, higher amount. Until
 * SALE_ENDS_AT the main shop shows and charges the older Stripe price instead,
 * then switches back by itself. To stop early, set SALE_ENDS_AT to a past date.
 *
 * The trade site never calls this, so it always works from the full price.
 * Pure helpers with no server deps, safe in client components.
 */
import type { CartItem } from "./cart-store";
import type { Product } from "./products";

/** Midnight, UK time, going into 1 January 2027. */
export const SALE_ENDS_AT = Date.parse("2027-01-01T00:00:00Z");

type SalePrice = {
  fullPriceId: string;
  fullAmount: number; // pence, from 1 January
  salePriceId: string;
  saleAmount: number; // pence, until then
};

const SALE_PRICES: Record<string, SalePrice> = {
  // 54mm Ford Centre Caps — Black
  prod_VZrlVWOpftgR5i: { fullPriceId: "price_1UpVtoPHXJh12nVJFc63ib1U", fullAmount: 1199, salePriceId: "price_1UYi1ZPHXJh12nVJcj9EV2zH", saleAmount: 899 },
  // 54mm Ford Centre Caps — Blue
  prod_VZrltRimY9tNmE: { fullPriceId: "price_1UpVtqPHXJh12nVJ64i8XOtL", fullAmount: 1199, salePriceId: "price_1UYi1WPHXJh12nVJQGKUQMil", saleAmount: 899 },
  // 54mm Ford Centre Caps — Navy & Silver
  prod_VZrllRkp0aDkkK: { fullPriceId: "price_1UpVtoPHXJh12nVJPSIKcxIj", fullAmount: 1199, salePriceId: "price_1UYi1dPHXJh12nVJaf0DK35S", saleAmount: 899 },
  // 56mm BMW Centre Caps — Set of 4
  prod_V1vYWX8ka5Ftgm: { fullPriceId: "price_1UpVthPHXJh12nVJLsn1vPf9", fullAmount: 1199, salePriceId: "price_1U7dQDPHXJh12nVJtODmPCDv", saleAmount: 899 },
  // 56mm Centre Caps for Volkswagen – Set of 4 Alloy Wheel Caps
  prod_VrDmVBn0yryaxv: { fullPriceId: "price_1UpVtqPHXJh12nVJ2xtK4wgX", fullAmount: 1199, salePriceId: "price_1UpVLDPHXJh12nVJ0fMPzR9p", saleAmount: 899 },
  // 59mm Jaguar Centre Caps — Black
  prod_VZrlp505wa9zmf: { fullPriceId: "price_1UpVtpPHXJh12nVJPlPagXGm", fullAmount: 1199, salePriceId: "price_1UYi1pPHXJh12nVJIESEST9d", saleAmount: 899 },
  // 59mm Jaguar Centre Caps — Blue
  prod_VZrlMhO3dtCByE: { fullPriceId: "price_1UpVtmPHXJh12nVJ5ztI0erc", fullAmount: 1199, salePriceId: "price_1UYi1wPHXJh12nVJiGENcl6e", saleAmount: 899 },
  // 59mm Jaguar Centre Caps — Green
  prod_VZrlsis9sBKqqm: { fullPriceId: "price_1UpVtpPHXJh12nVJlCjarNQE", fullAmount: 1199, salePriceId: "price_1UYi1tPHXJh12nVJ0tEPOlwC", saleAmount: 899 },
  // 59mm Jaguar Centre Caps — Red
  prod_VZrlNjIVcyLsRk: { fullPriceId: "price_1UpVtnPHXJh12nVJYOfcRcdi", fullAmount: 1199, salePriceId: "price_1UYi1hPHXJh12nVJ96YGBAh9", saleAmount: 899 },
  // 60mm Audi Centre Caps — Black
  prod_VZrlMpjCHfT4A2: { fullPriceId: "price_1UpVtmPHXJh12nVJ2htSVBAy", fullAmount: 1199, salePriceId: "price_1UYi23PHXJh12nVJ8N3mZUw2", saleAmount: 899 },
  // 60mm Audi Centre Caps — Grey
  prod_VZrlQiqEZpuGMw: { fullPriceId: "price_1UpVtnPHXJh12nVJYTLFcNnh", fullAmount: 1199, salePriceId: "price_1UYi20PHXJh12nVJhsI24C3H", saleAmount: 899 },
  // 61mm Audi Centre Caps — Black & Chrome Rings
  prod_V1vo9CUYsOqMoJ: { fullPriceId: "price_1UpVtkPHXJh12nVJl59tORYG", fullAmount: 1199, salePriceId: "price_1U1rxHPHXJh12nVJaz2kvaGS", saleAmount: 899 },
  // 61mm Audi Centre Caps — Grey & Chrome Rings
  prod_V1vqLcIlPWaAPp: { fullPriceId: "price_1UpVtkPHXJh12nVJmiI9zU2E", fullAmount: 1199, salePriceId: "price_1U1rypPHXJh12nVJOsBLf0l0", saleAmount: 899 },
  // 63mm Land Rover Centre Caps — Black
  prod_VrDtQS99DPIQWn: { fullPriceId: "price_1UpVtrPHXJh12nVJciL91EUW", fullAmount: 1199, salePriceId: "price_1UpVRIPHXJh12nVJXLFUQyBn", saleAmount: 899 },
  // 63mm Land Rover Centre Caps — Black & Silver
  prod_V1vfOyDoWQzHxH: { fullPriceId: "price_1UpVtiPHXJh12nVJeopoaiDg", fullAmount: 1199, salePriceId: "price_1U1rnxPHXJh12nVJg8sWMNLk", saleAmount: 899 },
  // 63mm Land Rover Centre Caps — Black with Dark Green Oval
  prod_VrDtzf5dHWR84o: { fullPriceId: "price_1UpVtuPHXJh12nVJG71UkOI9", fullAmount: 1199, salePriceId: "price_1UpVRKPHXJh12nVJWHj1hNLk", saleAmount: 899 },
  // 63mm Land Rover Centre Caps — Black with Green Oval & Silver Rim
  prod_VrDtizFidMGJ28: { fullPriceId: "price_1UpVtsPHXJh12nVJMTHh1qfZ", fullAmount: 1199, salePriceId: "price_1UpVRJPHXJh12nVJUz2eyEpm", saleAmount: 899 },
  // 63mm Land Rover Centre Caps — Silver
  prod_VrDtryEYsiqQWG: { fullPriceId: "price_1UpVtsPHXJh12nVJgF0hbg8b", fullAmount: 1199, salePriceId: "price_1UpVRKPHXJh12nVJUxSSX5EK", saleAmount: 899 },
  // 63mm Land Rover Centre Caps — Silver with Black Oval
  prod_VrDtuCogAfGMw8: { fullPriceId: "price_1UpVttPHXJh12nVJTZvUJ0tY", fullAmount: 1199, salePriceId: "price_1UpVRLPHXJh12nVJC4DyG5UN", saleAmount: 899 },
  // 63mm Land Rover Centre Caps — Silver with Dark Green & Gold Oval
  prod_VrDt7b1UKqGoBk: { fullPriceId: "price_1UpVtrPHXJh12nVJ35viYFZc", fullAmount: 1199, salePriceId: "price_1UpVRMPHXJh12nVJp3KSA1b3", saleAmount: 899 },
  // 63mm Land Rover Centre Caps — Silver with Green Oval
  prod_VrDts5HnRDVg7y: { fullPriceId: "price_1UpVttPHXJh12nVJjYYUXwgt", fullAmount: 1199, salePriceId: "price_1UpVRLPHXJh12nVJFXS90dKo", saleAmount: 899 },
  // 63mm Range Rover Centre Caps — Black & Silver
  prod_V1vdYT7m4FANbR: { fullPriceId: "price_1UpVtiPHXJh12nVJCodRv6Dl", fullAmount: 1199, salePriceId: "price_1U1rlvPHXJh12nVJAx7aTz3e", saleAmount: 899 },
  // 65mm Centre Caps for Volkswagen – Set of 4 Alloy Wheel Caps
  prod_VO4DxPC3jhST4R: { fullPriceId: "price_1UpVtlPHXJh12nVJGUCLZOtU", fullAmount: 1199, salePriceId: "price_1UNI5SPHXJh12nVJhQ3GVhLT", saleAmount: 899 },
  // 68mm BMW Centre Caps — Set of 4
  prod_V1XsOVwieb931r: { fullPriceId: "price_1UpVtgPHXJh12nVJb5XSUp1W", fullAmount: 1199, salePriceId: "price_1U1UnDPHXJh12nVJoP3wFgKo", saleAmount: 899 },
  // 69mm Audi Centre Caps — Black & Silver Rings
  prod_V1vihEN4xyngah: { fullPriceId: "price_1UpVtjPHXJh12nVJKbdQzt0D", fullAmount: 1199, salePriceId: "price_1U1rqtPHXJh12nVJfXl0QHX3", saleAmount: 899 },
  // 69mm Audi Centre Caps — Grey & Chrome Rings
  prod_V1vkRe4G6D7az9: { fullPriceId: "price_1UpVtjPHXJh12nVJmFE7kqwz", fullAmount: 1199, salePriceId: "price_1U1rstPHXJh12nVJ072dB2K3", saleAmount: 899 },
  // 75mm Mercedes-Benz Centre Caps — Black & Silver Laurel Wreath
  prod_V1XwTFOfTmv7LY: { fullPriceId: "price_1UpVtgPHXJh12nVJo8LgxmlP", fullAmount: 1199, salePriceId: "price_1U1Uq8PHXJh12nVJCBiLzhAE", saleAmount: 899 },
  // 75mm Mercedes-Benz Centre Caps — Blue & Silver Laurel Wreath
  prod_V1Xxn1rz4Sbin3: { fullPriceId: "price_1UpVthPHXJh12nVJwZLF7QW6", fullAmount: 1199, salePriceId: "price_1U1UrqPHXJh12nVJihu9Bohi", saleAmount: 899 },
  // 56mm Floating 50th Anniversary BMW Centre Caps
  prod_VZrltOWaJGayiq: { fullPriceId: "price_1UpVyGPHXJh12nVJpYTyzE6B", fullAmount: 3499, salePriceId: "price_1UYi2KPHXJh12nVJ99r9IJZT", saleAmount: 2499 },
  // 56mm Floating BMW Centre Caps — Blue & White
  prod_VZrlNLwcI0MMja: { fullPriceId: "price_1UpVyFPHXJh12nVJwceNdqjb", fullAmount: 3499, salePriceId: "price_1UYi2CPHXJh12nVJvZF9ga0d", saleAmount: 2499 },
  // 68mm Floating 50th Anniversary BMW Centre Caps
  prod_VZrlCLbpaLJZfC: { fullPriceId: "price_1UpVyEPHXJh12nVJAp5041NM", fullAmount: 3499, salePriceId: "price_1UYi2OPHXJh12nVJmJUAbJ4F", saleAmount: 2499 },
  // 68mm Floating BMW Centre Caps — Blue & White
  prod_VZrlXGjQucL64a: { fullPriceId: "price_1UpVyFPHXJh12nVJcNwl5tBC", fullAmount: 3499, salePriceId: "price_1UYi2GPHXJh12nVJMt0ZMYRI", saleAmount: 2499 },
};

export function saleIsOn(now: number = Date.now()): boolean {
  return now < SALE_ENDS_AT;
}

/** The product at its sale price. Unchanged if it isn't in the sale. */
export function withSale(product: Product, now?: number): Product {
  const sale = SALE_PRICES[product.id];
  // If the price is later changed in Stripe, that new price wins.
  if (!sale || !saleIsOn(now) || product.priceId !== sale.fullPriceId) return product;
  return {
    ...product,
    priceId: sale.salePriceId,
    unitAmount: sale.saleAmount,
    goesUpTo: sale.fullAmount,
  };
}

/** Bring saved bag items onto today's price, in either direction. */
export function repriceCart(items: CartItem[], now?: number): CartItem[] {
  const on = saleIsOn(now);
  const out: CartItem[] = [];
  for (const item of items) {
    const sale = SALE_PRICES[item.productId];
    let next = item;
    if (sale && on && item.priceId === sale.fullPriceId) {
      next = { ...item, priceId: sale.salePriceId, unitAmount: sale.saleAmount };
    } else if (sale && !on && item.priceId === sale.salePriceId) {
      next = { ...item, priceId: sale.fullPriceId, unitAmount: sale.fullAmount };
    }
    const same = out.findIndex((i) => i.priceId === next.priceId);
    if (same >= 0) out[same] = { ...out[same], quantity: out[same].quantity + next.quantity };
    else out.push(next);
  }
  return out;
}
