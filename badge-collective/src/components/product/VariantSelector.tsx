"use client";

import * as React from "react";
import Image from "next/image";
import { Check, ShoppingBag } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatGBP } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { QuantityStepper } from "@/components/cart/quantity-stepper";
import { useCart } from "@/lib/cart-store";
import { useTradeCart } from "@/lib/trade/trade-cart";
import { WHATSAPP_PREORDER_DISPLAY, WHATSAPP_PREORDER_DIGITS } from "@/lib/trade/config";
import { WhatsAppButton } from "@/components/site/whatsapp-button";
import { ChromeRule } from "@/components/site/section";
import { GoesUpNote } from "./LastChance";
import { orderedOptionTypes, optionLabel, slugify } from "@/lib/groups";

export type VariantData = {
  id: string;
  priceId: string;
  name: string;
  image: string;
  images: string[];
  unitAmount: number;
  goesUpTo?: number;
  stock: number;
  options: Record<string, string>; // option type -> value
  description: string;
};

type Sel = Record<string, string>;

const val = (v: VariantData, t: string): string | null => v.options?.[t] ?? null;

export function VariantSelector({
  groupName,
  variants,
  initial,
  cover = null,
  trade,
}: {
  groupName: string;
  variants: VariantData[];
  initial: Sel;
  cover?: string | null; // front photo, shown until an option is picked
  // Trade mode: trade price per variant id. Adds to the trade bag instead.
  trade?: Record<string, { pricePence: number; tier: string; minSets: number }>;
}) {
  const addItem = useCart((s) => s.addItem);
  const openCart = useCart((s) => s.openCart);
  const addTrade = useTradeCart((s) => s.add);

  // Distinct values per option type (variants arrive sorted by group_order).
  const valuesByType = React.useMemo(() => {
    const m: Record<string, string[]> = {};
    for (const v of variants) {
      for (const [t, value] of Object.entries(v.options ?? {})) {
        (m[t] ??= []);
        if (value && !m[t].includes(value)) m[t].push(value);
      }
    }
    return m;
  }, [variants]);

  // Only show a row for option types with more than one value.
  const optionTypes = React.useMemo(
    () => orderedOptionTypes(Object.keys(valuesByType).filter((t) => valuesByType[t].length > 1)),
    [valuesByType],
  );

  const firstInStock = React.useMemo(
    () => variants.find((v) => v.stock > 0) ?? variants[0],
    [variants],
  );

  const matchCount = React.useCallback(
    (v: VariantData, s: Sel) => optionTypes.filter((t) => val(v, t) === s[t]).length,
    [optionTypes],
  );

  const bestFor = React.useCallback(
    (want: Sel, pool: VariantData[]) =>
      [...pool].sort(
        (a, b) =>
          matchCount(b, want) - matchCount(a, want) ||
          Number(b.stock > 0) - Number(a.stock > 0),
      )[0],
    [matchCount],
  );

  const selFromVariant = React.useCallback(
    (v: VariantData): Sel => {
      const s: Sel = {};
      for (const t of optionTypes) {
        const x = val(v, t);
        if (x) s[t] = x;
      }
      return s;
    },
    [optionTypes],
  );

  const [sel, setSel] = React.useState<Sel>(() => {
    // Honour the URL where valid, else default to the first in-stock variant,
    // then snap to the nearest real (in-stock preferred) variant.
    const want: Sel = {};
    for (const t of optionTypes) {
      const fromUrl = initial[t];
      want[t] =
        fromUrl && valuesByType[t].includes(fromUrl)
          ? fromUrl
          : val(firstInStock, t) ?? valuesByType[t][0];
    }
    return selFromVariant(bestFor(want, variants));
  });

  const matches = (v: VariantData, s: Sel) => optionTypes.every((t) => val(v, t) === s[t]);
  const selected = variants.find((v) => matches(v, sel)) ?? null;
  const selId = selected?.id ?? "";

  const [mainImage, setMainImage] = React.useState<string>(
    cover && Object.keys(initial).length === 0 ? cover : (selected ?? firstInStock).image,
  );
  const [qty, setQty] = React.useState(1);
  const [added, setAdded] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);

  // Keep the URL in step with the selection (slugified values). No navigation.
  React.useEffect(() => {
    setQty(1);
    try {
      const params = new URLSearchParams(window.location.search);
      for (const t of optionTypes) {
        if (sel[t]) params.set(t, slugify(sel[t]));
        else params.delete(t);
      }
      const qs = params.toString();
      window.history.replaceState(
        null,
        "",
        qs ? `${window.location.pathname}?${qs}` : window.location.pathname,
      );
    } catch {
      /* no-op */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selId]);

  // Availability of a value given the OTHER currently-selected options.
  const stateOf = (t: string, value: string): "ok" | "soldout" | "unavailable" => {
    const other = optionTypes.filter((o) => o !== t);
    const existing = variants.filter(
      (v) => val(v, t) === value && other.every((o) => val(v, o) === sel[o]),
    );
    if (existing.length === 0) return "unavailable";
    return existing.some((v) => v.stock > 0) ? "ok" : "soldout";
  };

  const setOption = (t: string, value: string) => {
    const cands = variants.filter((v) => val(v, t) === value);
    if (cands.length === 0) return;
    const want: Sel = { ...sel, [t]: value };
    const pick = bestFor(want, cands);
    setSel(selFromVariant(pick));
    setMainImage(pick.image);
  };

  // Gallery: every variant's images (max 8 each), selected first, de-duped.
  const thumbs = React.useMemo(() => {
    const list: { src: string; variantId: string }[] = [];
    const push = (v: VariantData) => {
      for (const src of (v.images.length ? v.images : [v.image]).slice(0, 8)) {
        list.push({ src, variantId: v.id });
      }
    };
    if (cover) list.push({ src: cover, variantId: selId || firstInStock.id });
    if (selected) push(selected);
    for (const v of variants) if (!selected || v.id !== selected.id) push(v);
    const seen = new Set<string>();
    return list.filter((it) => (seen.has(it.src) ? false : (seen.add(it.src), true)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variants, selId, cover]);

  const onThumb = (src: string, variantId: string) => {
    setMainImage(src);
    if (!selected || variantId !== selected.id) {
      const v = variants.find((x) => x.id === variantId);
      if (v) setSel(selFromVariant(v));
    }
  };

  const inStock = !!selected && selected.stock > 0;
  const lowStock = inStock && selected!.stock <= 5;
  const tradeInfo = trade && selected ? trade[selected.id] : undefined;

  const handleAdd = () => {
    if (!selected || selected.stock <= 0) return;
    const optText = optionTypes
      .map((t) => sel[t])
      .filter(Boolean)
      .join(", ");
    const label = optText ? `${groupName} — ${optText}` : groupName;
    if (trade) {
      if (!tradeInfo) return;
      addTrade(
        {
          productId: selected.id,
          priceId: selected.priceId,
          name: label,
          image: selected.image,
          tradePricePence: tradeInfo.pricePence,
          tier: tradeInfo.tier,
          stock: selected.stock,
        },
        qty,
      );
    } else addItem(
      {
        priceId: selected.priceId,
        productId: selected.id,
        name: label,
        image: selected.image,
        unitAmount: selected.unitAmount,
      },
      qty,
    );
    if (!trade) openCart();
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 2000);
  };

  const priceText = selected
    ? formatGBP(selected.unitAmount)
    : `From ${formatGBP(Math.min(...variants.map((v) => v.unitAmount)))}`;
  const pics = thumbs.map((t) => t.src);

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
      {/* Gallery */}
      <div className="flex flex-col gap-3">
        <div className="relative overflow-hidden rounded-md border border-border bg-surface">
          <span className="product-glow absolute inset-0" aria-hidden="true" />
          <div className="relative aspect-square">
            <Image
              src={mainImage}
              alt={selected?.name ?? groupName}
              fill
              priority
              sizes="(min-width: 1024px) 560px, 100vw"
              className={cn("object-cover", !inStock && "opacity-50 grayscale")}
            />
          </div>
        </div>
        {pics.length > 1 ? (
          <div className="flex flex-wrap gap-3">
            {thumbs.map((t, i) => (
              <button
                key={`${t.src}-${i}`}
                type="button"
                onClick={() => onThumb(t.src, t.variantId)}
                aria-label={`View image ${i + 1} of ${thumbs.length}`}
                aria-pressed={t.src === mainImage}
                className={cn(
                  "relative size-16 shrink-0 overflow-hidden rounded-sm border bg-surface transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  t.src === mainImage
                    ? "border-chrome"
                    : "border-border hover:border-chrome/50",
                )}
              >
                <Image src={t.src} alt="" fill sizes="64px" className="object-cover" />
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {/* Details */}
      <div className="flex flex-col">
        <h1 className="font-serif text-3xl font-medium leading-tight tracking-tight text-foreground sm:text-4xl">
          {groupName}
        </h1>
        {tradeInfo ? (
          <>
            <div className="mt-4 flex items-baseline gap-3">
              <p className="text-2xl tabular-nums text-chrome">
                {formatGBP(tradeInfo.pricePence)}
              </p>
              <p className="text-sm tabular-nums text-muted-foreground/60 line-through">
                {priceText} retail
              </p>
              <span className="text-sm text-muted-foreground">per set</span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Minimum {tradeInfo.minSets} sets — mix any designs at this price to
              reach it.
            </p>
          </>
        ) : (
          <>
            <p className="mt-4 text-2xl tabular-nums text-chrome">{priceText}</p>
            {selected?.goesUpTo ? (
              <GoesUpNote to={selected.goesUpTo} className="mt-2 text-sm" />
            ) : null}
          </>
        )}

        <div className="mt-4 flex items-center gap-2 text-sm">
          <span
            className={cn(
              "inline-block size-1.5 rounded-full",
              inStock ? "bg-chrome" : "bg-muted-foreground/50",
            )}
            aria-hidden="true"
          />
          <span className="text-muted-foreground">
            {inStock
              ? trade
                ? `In stock, ${selected!.stock} available`
                : lowStock
                ? `In stock, only ${selected!.stock} left`
                : "In stock"
              : selected
                ? "Sold out"
                : "Not available"}
          </span>
        </div>

        <ChromeRule className="my-7 opacity-60" />

        {/* Option rows */}
        <div className="flex flex-col gap-5">
          {optionTypes.map((t) => (
            <div key={t}>
              <p className="label-caps mb-2 text-muted-foreground">
                {optionLabel(t)}
                {sel[t] ? <span className="text-foreground"> · {sel[t]}</span> : null}
              </p>
              <div className="flex flex-wrap gap-2">
                {valuesByType[t].map((value) => {
                  const isSelected = sel[t] === value;
                  const state = stateOf(t, value);
                  return (
                    <button
                      key={value}
                      type="button"
                      disabled={state === "unavailable"}
                      title={
                        state === "unavailable"
                          ? "Not available"
                          : state === "soldout"
                            ? "Sold out"
                            : undefined
                      }
                      onClick={() => setOption(t, value)}
                      aria-pressed={isSelected}
                      className={cn(
                        "rounded-sm border px-4 py-2 text-sm transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isSelected
                          ? "chrome-fill border-chrome text-[#0a0a0a]"
                          : "border-chrome/35 text-foreground hover:border-chrome/70",
                        state === "unavailable" && "cursor-not-allowed opacity-30",
                        state === "soldout" && "line-through",
                        state !== "unavailable" && "cursor-pointer",
                      )}
                    >
                      {value}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Add to cart */}
        <div className="mt-8">
          {inStock ? (
            <div className="flex flex-col gap-4 sm:flex-row sm:items-stretch">
              <QuantityStepper
                value={qty}
                max={selected!.stock}
                onIncrement={() => setQty((q) => Math.min(selected!.stock, q + 1))}
                onDecrement={() => setQty((q) => Math.max(1, q - 1))}
              />
              <Button size="lg" className="flex-1" onClick={handleAdd} aria-live="polite">
                {added ? (
                  <>
                    <Check /> Added to {trade ? "trade bag" : "bag"}
                  </>
                ) : (
                  <>
                    <ShoppingBag /> {trade ? "Add to Trade Bag" : "Add to Bag"}
                  </>
                )}
              </Button>
            </div>
          ) : trade ? (
            <p className="rounded-md border border-border bg-surface/50 p-6 text-sm leading-relaxed text-muted-foreground">
              Out of stock.{" "}
              <a
                href={`https://wa.me/${WHATSAPP_PREORDER_DIGITS}?text=${encodeURIComponent(
                  `Hi Badge Collective, I'd like to pre-order the ${selected?.name ?? groupName} (trade).`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-chrome underline-offset-4 hover:underline"
              >
                WhatsApp us on {WHATSAPP_PREORDER_DISPLAY}
              </a>{" "}
              to arrange a pre-order.
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              <Button size="lg" disabled className="w-full sm:w-auto">
                {selected ? "Sold out" : "Not available"}
              </Button>
              <p className="text-sm text-muted-foreground">
                {selected
                  ? "This option has sold out. We can let you know when it's back, or try to source it for you."
                  : "That combination isn't available. Pick another option above, or message us and we'll try to source it."}
              </p>
              <WhatsAppButton
                message={`Hi Badge Collective, do you have the ${
                  selected?.name ?? groupName
                } available?`}
                label="Ask about this via WhatsApp"
              />
            </div>
          )}
        </div>

        {/* Selected variant's own description */}
        {selected?.description ? (
          <>
            <ChromeRule className="my-7 opacity-60" />
            <p className="whitespace-pre-line text-base leading-relaxed text-muted-foreground">
              {selected.description}
            </p>
          </>
        ) : null}
      </div>
    </div>
  );
}
