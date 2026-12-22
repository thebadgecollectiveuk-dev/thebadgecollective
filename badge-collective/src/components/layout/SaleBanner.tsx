"use client";

import * as React from "react";
import Link from "next/link";

import { SALE_ENDS_AT, saleIsOn } from "@/lib/sale";

function subscribe(onChange: () => void) {
  // Hide it at midnight even if the page has been left open.
  const left = SALE_ENDS_AT - Date.now();
  if (left <= 0 || left > 2 ** 31 - 1) return () => {};
  const timer = setTimeout(onChange, left + 50);
  return () => clearTimeout(timer);
}

// The server only includes this while the sale is on (see layout.tsx).
const isOn = () => saleIsOn();

/** Site-wide "last chance" banner. Removes itself when the sale ends. */
export function SaleBanner() {
  const on = React.useSyncExternalStore(subscribe, isOn, () => true);
  if (!on) return null;

  return (
    <Link
      href="/shop"
      className="chrome-fill block px-4 py-3 text-center text-[#0a0a0a] focus-visible:outline-none focus-visible:underline"
    >
      <strong className="block text-base font-bold uppercase tracking-wide sm:text-lg">
        Last chance at these prices
      </strong>
      <span className="mt-0.5 block text-sm">
        Selected cap sets £8.99 and BMW floating caps £24.99. Prices go up 1 January.{" "}
        <span className="whitespace-nowrap font-semibold underline underline-offset-4">
          Shop now
        </span>
      </span>
    </Link>
  );
}
