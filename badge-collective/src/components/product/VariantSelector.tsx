"use client";

import * as React from "react";
import Image from "next/image";
import { Check, ShoppingBag } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatGBP } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { QuantityStepper } from "@/components/cart/quantity-stepper";
import { useCart } from "@/lib/cart-store";
import { WhatsAppButton } from "@/components/site/whatsapp-button";
import { ChromeRule } from "@/components/site/section";
import { OPTION_TYPES, OPTION_PARAM, type OptionType } from "@/lib/groups";

export type VariantData = {
  id: string;
  priceId: string;
  name: string;
  image: string;
  images: string[];
  unitAmount: number;
  stock: number;
  size: string | null;
  colour: string | null;
  style: string | null;
  description: string;
};

const TYPE_LABEL: Record<OptionType, string> = {
  size: "Size",
  colour: "Colour",
  style: "Style",
};

const valOf = (v: VariantData, t: OptionType): string | null =>
  t === "size" ? v.size : t === "colour" ? v.colour : v.style;

type Sel = Partial<Record<OptionType, string>>;

export function VariantSelector({
  groupName,
  variants,
  initial,
}: {
  groupName: string;
  variants: VariantData[];
  initial: Sel;
}) {
  const addItem = useCart((s) => s.addItem);
  const openCart = useCart((s) => s.openCart);

  // Distinct values per option type (in first-seen order).
  const valuesByType = React.useMemo(() => {
    const m: Record<OptionType, string[]> = { size: [], colour: [], style: [] };
    for (const t of OPTION_TYPES) {
      for (const v of variants) {
        const x = valOf(v, t);
        if (x && !m[t].includes(x)) m[t].push(x);
      }
    }
    return m;
  }, [variants]);

  // Only show buttons for option types with more than one value.
  const activeTypes = React.useMemo(
    () => OPTION_TYPES.filter((t) => valuesByType[t].length > 1),
    [valuesByType],
  );

  const firstInStock = React.useMemo(
    () => variants.find((v) => v.stock > 0) ?? variants[0],
    [variants],
  );

  const matches = React.useCallback(
    (v: VariantData, s: Sel) => activeTypes.every((t) => valOf(v, t) === s[t]),
    [activeTypes],
  );

  const findVariant = React.useCallback(
    (s: Sel) => variants.find((v) => matches(v, s)) ?? null,
    [variants, matches],
  );

  const [sel, setSel] = React.useState<Sel>(() => {
    const s: Sel = {};
    for (const t of activeTypes) {
      const want = initial[t];
      s[t] =
        want && valuesByType[t].includes(want)
          ? want
          : valOf(firstInStock, t) ?? valuesByType[t][0];
    }
    return s;
  });

  const selected = findVariant(sel);
  const selId = selected?.id ?? "";

  const [mainImage, setMainImage] = React.useState<string>(
    (selected ?? firstInStock).image,
  );
  const [qty, setQty] = React.useState(1);
  const [added, setAdded] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);

  // Keep the URL in step with the selection (so links to a variant work), and
  // reset quantity when the variant changes. Does not navigate or scroll.
  React.useEffect(() => {
    setQty(1);
    try {
      const params = new URLSearchParams(window.location.search);
      for (const t of activeTypes) {
        if (sel[t]) params.set(OPTION_PARAM[t], sel[t] as string);
        else params.delete(OPTION_PARAM[t]);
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

  // Is there an in-stock variant for this value given the other selected options?
  const valueInStock = (t: OptionType, value: string) => {
    const probe: Sel = { ...sel, [t]: value };
    return variants.some(
      (v) => v.stock > 0 && activeTypes.every((tt) => valOf(v, tt) === probe[tt]),
    );
  };

  const setOption = (t: OptionType, value: string) => {
    const next: Sel = { ...sel, [t]: value };
    setSel(next);
    const nv = findVariant(next);
    if (nv) setMainImage(nv.image);
  };

  // Gallery: every variant's images (max 8 each), selected variant first, de-duped.
  const thumbs = React.useMemo(() => {
    const list: { src: string; variantId: string }[] = [];
    const push = (v: VariantData) => {
      const imgs = (v.images.length ? v.images : [v.image]).slice(0, 8);
      for (const src of imgs) list.push({ src, variantId: v.id });
    };
    if (selected) push(selected);
    for (const v of variants) if (!selected || v.id !== selected.id) push(v);
    const seen = new Set<string>();
    return list.filter((it) => (seen.has(it.src) ? false : (seen.add(it.src), true)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variants, selId]);

  const onThumb = (src: string, variantId: string) => {
    setMainImage(src);
    if (!selected || variantId !== selected.id) {
      const v = variants.find((x) => x.id === variantId);
      if (v) {
        const next: Sel = {};
        for (const t of activeTypes) {
          const x = valOf(v, t);
          if (x) next[t] = x;
        }
        setSel(next);
      }
    }
  };

  const inStock = !!selected && selected.stock > 0;
  const lowStock = inStock && selected!.stock <= 5;

  const handleAdd = () => {
    if (!selected || selected.stock <= 0) return;
    const optText = activeTypes
      .map((t) => sel[t])
      .filter(Boolean)
      .join(", ");
    const label = optText ? `${groupName} — ${optText}` : groupName;
    addItem(
      {
        priceId: selected.priceId,
        productId: selected.id,
        name: label,
        image: selected.image,
        unitAmount: selected.unitAmount,
      },
      qty,
    );
    openCart();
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
        <p className="mt-4 text-2xl tabular-nums text-chrome">{priceText}</p>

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
              ? lowStock
                ? `In stock, only ${selected!.stock} left`
                : "In stock"
              : selected
                ? "Sold out"
                : "Not available"}
          </span>
        </div>

        <ChromeRule className="my-7 opacity-60" />

        {/* Option buttons */}
        <div className="flex flex-col gap-5">
          {activeTypes.map((t) => (
            <div key={t}>
              <p className="label-caps mb-2 text-muted-foreground">
                {TYPE_LABEL[t]}
                {sel[t] ? <span className="text-foreground"> · {sel[t]}</span> : null}
              </p>
              <div className="flex flex-wrap gap-2">
                {valuesByType[t].map((value) => {
                  const isSelected = sel[t] === value;
                  const available = valueInStock(t, value);
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setOption(t, value)}
                      aria-pressed={isSelected}
                      className={cn(
                        "rounded-sm border px-4 py-2 text-sm transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isSelected
                          ? "chrome-fill border-chrome text-[#0a0a0a]"
                          : "border-chrome/35 text-foreground hover:border-chrome/70",
                        !available && !isSelected && "line-through opacity-40",
                        !available && isSelected && "line-through",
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
                    <Check /> Added to bag
                  </>
                ) : (
                  <>
                    <ShoppingBag /> Add to Bag
                  </>
                )}
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <Button size="lg" disabled className="w-full sm:w-auto">
                {selected ? "Sold out" : "Unavailable"}
              </Button>
              <p className="text-sm text-muted-foreground">
                {selected
                  ? "This option has sold out. We can let you know when it's back, or try to source it for you."
                  : "That combination isn't available. Pick another option, or message us and we'll try to source it."}
              </p>
              <WhatsAppButton
                message={`Hi Badge Collective, do you have the ${
                  selected?.name ?? groupName
                } back in stock?`}
                label="Notify me via WhatsApp"
              />
            </div>
          )}
        </div>

        {/* Description (selected variant's own) */}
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
