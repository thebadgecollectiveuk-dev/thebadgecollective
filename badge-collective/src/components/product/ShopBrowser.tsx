import Link from "next/link";

import { cn } from "@/lib/utils";
import { BRANDS } from "@/lib/brands";
import type { Product } from "@/lib/products";
import { shopListings, listingBrand } from "@/lib/groups";
import { ProductCard } from "./ProductCard";
import { GroupCard } from "./GroupCard";

/**
 * The shop grid + brand chips. Server-rendered so the grouped grid is correct
 * from first paint (and visible to crawlers); the brand chips are plain links,
 * so switching brand is an ordinary navigation (`?brand=...`).
 */
export function ShopBrowser({
  products,
  activeBrand = "all",
}: {
  products: Product[];
  activeBrand?: string;
}) {
  // One card per listing: a grouped product shows a single card for all its
  // variants; an ungrouped product shows exactly as it did before.
  const listings = shopListings(products);
  const filtered =
    activeBrand === "all"
      ? listings
      : listings.filter((l) => listingBrand(l) === activeBrand);

  const chips = [{ slug: "all", label: "All" }, ...BRANDS];

  return (
    <div>
      <div className="flex flex-wrap justify-center gap-2">
        {chips.map((c) => {
          const isActive = c.slug === activeBrand;
          const href = c.slug === "all" ? "/shop" : `/shop?brand=${c.slug}`;
          return (
            <Link
              key={c.slug}
              href={href}
              scroll={false}
              className={cn(
                "label-caps rounded-full border px-4 py-2 transition-colors duration-200",
                isActive
                  ? "border-chrome bg-surface text-foreground"
                  : "border-border text-muted-foreground hover:border-chrome/50 hover:text-foreground",
              )}
            >
              {c.label}
            </Link>
          );
        })}
      </div>

      <div className="mt-12">
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((l, i) =>
              l.kind === "group" ? (
                <GroupCard
                  key={`g-${l.group.slug}`}
                  group={l.group}
                  priority={i < 3}
                />
              ) : (
                <ProductCard
                  key={`p-${l.product.id}`}
                  product={l.product}
                  priority={i < 3}
                />
              ),
            )}
          </div>
        ) : (
          <p className="py-16 text-center text-muted-foreground">
            No badges in this category yet.
          </p>
        )}
      </div>
    </div>
  );
}
