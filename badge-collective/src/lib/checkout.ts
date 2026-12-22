"use server";

import { redirect } from "next/navigation";

import type { CartItem } from "./cart-store";
import { stripe } from "./stripe";
import { shippingFor } from "./format";
import { repriceCart } from "./sale";

/**
 * Create a checkout session for the cart.
 *
 * Live mode (Stripe key set): builds a real Stripe Checkout Session and
 * redirects to Stripe's hosted payment page.
 * Mock mode (no key): logs the cart and redirects to the "coming soon" page,
 * so the call site in the cart never has to change.
 */
export async function createCheckoutSession(cart: CartItem[]) {
  if (cart.length === 0) return;
  // Never trust the price saved in the browser: sale prices stop when the sale does.
  const items = repriceCart(cart);

  if (!stripe) {
    console.log("Cart submitted (mock mode):", JSON.stringify(items, null, 2));
    redirect("/checkout/coming-soon");
  }

  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  // Free UK shipping once the order subtotal reaches the threshold, else flat rate.
  const subtotal = items.reduce(
    (sum, item) => sum + item.unitAmount * item.quantity,
    0,
  );
  const shippingAmount = shippingFor(subtotal);

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: items.map((item) => ({
      price: item.priceId,
      quantity: item.quantity,
    })),
    shipping_address_collection: { allowed_countries: ["GB"] },
    shipping_options: [
      {
        // Standard delivery — kept first so Stripe pre-selects it as the default.
        shipping_rate_data: {
          type: "fixed_amount",
          fixed_amount: { amount: shippingAmount, currency: "gbp" },
          display_name:
            shippingAmount === 0
              ? "Free UK Shipping"
              : "Royal Mail Postage & Packaging",
          delivery_estimate: {
            minimum: { unit: "business_day", value: 2 },
            maximum: { unit: "business_day", value: 3 },
          },
        },
      },
      {
        // Optional upgrade — flat £4.99, Royal Mail Tracked 24 (tracked, next-day aim).
        shipping_rate_data: {
          type: "fixed_amount",
          fixed_amount: { amount: 499, currency: "gbp" },
          display_name: "Royal Mail Tracked 24",
          delivery_estimate: {
            minimum: { unit: "business_day", value: 1 },
            maximum: { unit: "business_day", value: 2 },
          },
        },
      },
      {
        // Optional upgrade — flat £15, guaranteed next working day.
        shipping_rate_data: {
          type: "fixed_amount",
          fixed_amount: { amount: 1500, currency: "gbp" },
          display_name: "Royal Mail Guaranteed Next Day",
          delivery_estimate: {
            minimum: { unit: "business_day", value: 1 },
            maximum: { unit: "business_day", value: 1 },
          },
        },
      },
    ],
    success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/cart`,
    automatic_tax: { enabled: false },
    payment_method_options: {
      card: {
        restrictions: {
          brands_blocked: ["american_express"],
        },
      },
    },
  });

  // redirect() throws internally, so this must sit outside any try/catch.
  redirect(session.url!);
}
