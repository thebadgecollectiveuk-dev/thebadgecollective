import { cn } from "@/lib/utils";
import { formatGBP } from "@/lib/format";

/** Corner tag on shop photos while a product is on its last-chance price. */
export function LastChanceTag() {
  return (
    <span className="label-caps chrome-fill absolute right-3 top-3 z-20 rounded-sm px-2.5 py-1 font-semibold text-[#0a0a0a]">
      Last chance price
    </span>
  );
}

export function GoesUpNote({ to, className }: { to: number; className?: string }) {
  return (
    <p className={cn("text-foreground", className)}>
      Goes up to {formatGBP(to)} on 1 January
    </p>
  );
}
