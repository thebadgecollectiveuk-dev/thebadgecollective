import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";
import { GoesUpNote, LastChanceTag } from "./LastChance";
import { formatGBP } from "@/lib/format";
import { type ProductGroup, groupHint } from "@/lib/groups";

type GroupCardProps = {
  group: ProductGroup;
  priority?: boolean;
};

/** Shop grid card for a grouped listing — one card for all its variants. */
export function GroupCard({ group, priority = false }: GroupCardProps) {
  const inStock = group.anyInStock; // sold out only when EVERY variant is sold out
  const href = `/shop/${group.slug}`;
  const hint = groupHint(group);
  const goesUpTo = group.variants.find((v) => v.unitAmount === group.fromPrice)?.goesUpTo;
  const priceText = group.samePrice
    ? formatGBP(group.fromPrice)
    : `From ${formatGBP(group.fromPrice)}`;

  return (
    <article className="group relative flex flex-col">
      <Link
        href={href}
        className="relative block overflow-hidden rounded-md border border-border bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        aria-label={`View ${group.name}`}
      >
        <div className="relative aspect-square">
          <span className="product-glow absolute inset-0 z-0 scale-90 opacity-70 transition-opacity duration-500 group-hover:opacity-100" aria-hidden="true" />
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
          {!inStock ? (
            <span className="label-caps absolute left-3 top-3 z-20 rounded-sm border border-border bg-background/80 px-2.5 py-1 text-muted-foreground backdrop-blur-sm">
              Sold out
            </span>
          ) : null}
          {inStock && goesUpTo ? <LastChanceTag /> : null}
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
          <p className={cn("shrink-0 text-sm tabular-nums", goesUpTo ? "font-semibold text-foreground" : "text-muted-foreground")}>
            {priceText}
          </p>
        </div>
        {goesUpTo ? <GoesUpNote to={goesUpTo} className="text-xs" /> : null}

        {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}

        {/* Hidden text so browser find / crawlers match variant names + option
            values (e.g. "55x20", "chrome", "50th") even though the card shows
            only the group. */}
        <span className="sr-only">
          {group.variants.map((v) => v.name).join(", ")}
          {" "}
          {Object.values(group.valuesByType).flat().join(", ")}
        </span>

        <div className="mt-3">
          <Link
            href={href}
            className="label-caps inline-flex items-center text-muted-foreground transition-colors duration-300 hover:text-chrome"
          >
            {inStock ? "Choose options" : "View"}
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
