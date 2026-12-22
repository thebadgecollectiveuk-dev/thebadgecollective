import type { NextConfig } from "next";

// The black and silver M Sport wing badge listings are now one listing. Keep old
// links (Google, socials) working and land them on the matching option.
const WING = "bmw-m-sport-wing-badges";
const wingRedirects = [
  { from: `${WING}-black`, colour: "black" },
  { from: `${WING}-chrome-silver`, colour: "silver" },
].flatMap(({ from, colour }) => [
  ...["45-15mm", "55-20mm"].map((size) => ({
    source: `/shop/${from}`,
    has: [{ type: "query" as const, key: "size", value: size }],
    destination: `/shop/${WING}?option=${size}-${colour}`,
    permanent: true,
  })),
  { source: `/shop/${from}`, destination: `/shop/${WING}`, permanent: true },
]);

// The black and grey Audi cap listings are now one. The size in the old link is kept.
const audiRedirects = ["black", "grey"].map((colour) => ({
  source: `/shop/audi-centre-caps-${colour}`,
  destination: `/shop/audi-centre-caps?colour=${colour}`,
  permanent: true,
}));

// Porsche caps were briefly listed as 76mm.
const porscheRedirects = [
  {
    source: "/shop/porsche-centre-caps-76mm",
    destination: "/shop/porsche-centre-caps-75mm",
    permanent: true,
  },
];

const nextConfig: NextConfig = {
  redirects: async () => [...wingRedirects, ...audiRedirects, ...porscheRedirects],
  images: {
    formats: ["image/avif", "image/webp"],
    // Allow product photos hosted on Stripe to load through next/image.
    remotePatterns: [{ protocol: "https", hostname: "files.stripe.com" }],
  },
};

export default nextConfig;
