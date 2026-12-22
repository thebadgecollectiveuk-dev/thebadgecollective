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

const nextConfig: NextConfig = {
  redirects: async () => wingRedirects,
  images: {
    formats: ["image/avif", "image/webp"],
    // Allow product photos hosted on Stripe to load through next/image.
    remotePatterns: [{ protocol: "https", hostname: "files.stripe.com" }],
  },
};

export default nextConfig;
