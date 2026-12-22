import type { Metadata } from "next";

import { getProducts } from "@/lib/products";
import { withSale } from "@/lib/sale";
import { Container } from "@/components/site/container";
import { Eyebrow, ChromeRule } from "@/components/site/section";
import { ShopBrowser } from "@/components/product/ShopBrowser";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Browse the full collection of premium, brand new car badges. Flat-rate £3.99 postage and packaging via Royal Mail.",
  alternates: { canonical: "/shop" },
};

// Re-read the catalogue from Stripe at most once a minute, so edits in the
// Stripe Dashboard appear on the site automatically without a redeploy.
export const revalidate = 60;

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ brand?: string }>;
}) {
  const products = (await getProducts()).map((p) => withSale(p));
  const { brand } = await searchParams;
  const activeBrand = brand ?? "all";

  return (
    <div className="py-16 sm:py-20">
      <Container>
        <header className="flex flex-col items-center gap-5 text-center">
          <Eyebrow>The Collection</Eyebrow>
          <h1 className="font-serif text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
            Shop all badges
          </h1>
          <ChromeRule className="max-w-[140px]" />
          <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
            {products.length} badges in the current collection. Brand new and
            ready to fit.
          </p>
        </header>

        <div className="mt-12">
          <ShopBrowser products={products} activeBrand={activeBrand} />
        </div>
      </Container>
    </div>
  );
}
