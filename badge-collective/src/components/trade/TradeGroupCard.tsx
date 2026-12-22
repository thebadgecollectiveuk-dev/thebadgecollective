import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";
import { formatGBP } from "@/lib/format";
import { brandLabel } from "@/lib/brands";
import { groupHint, type ProductGroup } from "@/lib/groups";
import type { TradeInfo } from "@/lib/trade/pricing";

type Props = {
  group: ProductGroup;
  infos: TradeInfo[]; // one per variant, all eligible
  basePath: string;
  priority?: boolean;
};

/** Trade shop card for a grouped listing: one card for all sizes / colours. */
export function TradeGroupCard({ group, infos, basePath, priority = false }: Props) {
  const inStock = group.anyInStock;
  const href = `${basePath}/product/${group.slug}`;
  const badge = brandLabel(group.brands[0]);
  const prices = infos.map((i) => i.tradePricePence!);
  const from = Math.min(...prices);
  const minSets = infos[prices.indexOf(from)].minSets;

  return (
    <article className="group relative flex flex-col">
      <Link
        href={href}
        className="relative block overflow-hidden rounded-md border border-border bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        aria-label={`View ${group.name}`}
      >
        <div className="relative aspect-square">
          <span
            className="product-glow absolute inset-0 z-0 scale-90 opacity-70 transition-opacity duration-500 group-hover:opacity-100"
            aria-hidden="true"
          />
          <Image
            src={group.image}
            alt={group.name}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 90vw"
            className={cn(
              "relative z-10 object-cover transition-[transform,filter] duration-500 ease-out group-hover:scale-[1.03]",
              !inStock && "opacity-40 grayscale",
            )}
          />
          {badge ? (
            <span className="label-caps absolute left-3 top-3 z-20 rounded-sm border border-chrome/30 bg-background/80 px-2.5 py-1 text-chrome backdrop-blur-sm">
              {badge}
            </span>
          ) : null}
          {!inStock ? (
            <span className="label-caps absolute right-3 top-3 z-20 rounded-sm border border-border bg-background/80 px-2.5 py-1 text-muted-foreground backdrop-blur-sm">
              Out of stock
            </span>
          ) : null}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-1 pt-4">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-serif text-lg leading-snug text-foreground">
            <Link
              href={href}
              className="transition-colors duration-300 hover:text-chrome focus-visible:outline-none focus-visible:text-chrome"
            >
              {group.name}
            </Link>
          </h3>
          <p className="shrink-0 text-right text-sm tabular-nums">
            <span className="block text-chrome">
              {new Set(prices).size > 1 ? "From " : ""}
              {formatGBP(from)}
            </span>
            <span className="block text-xs text-muted-foreground/60 line-through">
              {formatGBP(group.fromPrice)}
            </span>
          </p>
        </div>

        <p className="text-xs text-muted-foreground">{groupHint(group)}</p>
        <p className="text-xs text-muted-foreground">
          Trade price per set · minimum {minSets} sets
        </p>

        <div className="mt-3">
          <Link
            href={href}
            className="label-caps inline-flex items-center text-muted-foreground transition-colors duration-300 hover:text-chrome"
          >
            Choose options
            <span
              aria-hidden="true"
              className="ml-2 transition-transform duration-300 group-hover:translate-x-1"
            >
              &rarr;
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}
