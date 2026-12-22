import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { SaleBanner } from "@/components/layout/SaleBanner";
import { saleIsOn } from "@/lib/sale";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { JsonLd } from "@/components/seo/JsonLd";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = "https://www.thebadgecollective.com";

// Rebuild static pages regularly so the sale banner drops off them on time.
export const revalidate = 300;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "The Badge Collective: Premium Brand New Car Badges",
    template: "%s · The Badge Collective",
  },
  description:
    "Premium, brand new car badges for the enthusiast. Shipped across the UK with free delivery on orders over £65.",
  keywords: [
    "car badges",
    "automotive badges",
    "BMW roundel",
    "Mercedes badge",
    "car emblems",
    "new car badges",
    "UK",
  ],
  openGraph: {
    type: "website",
    locale: "en_GB",
    siteName: "The Badge Collective",
    title: "The Badge Collective",
    description:
      "Premium, brand new car badges for the enthusiast.",
    url: siteUrl,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "The Badge Collective" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Badge Collective",
    description:
      "Premium, brand new car badges for the enthusiast.",
    images: ["/og.jpg"],
  },
  robots: { index: true, follow: true },
};

// Tells Google who runs the site, so it can show the brand in search.
const storeSchema = {
  "@context": "https://schema.org",
  "@type": "OnlineStore",
  name: "The Badge Collective",
  url: siteUrl,
  logo: `${siteUrl}/og.jpg`,
  email: "thebadgecollectiveuk@gmail.com",
  areaServed: "GB",
  sameAs: [
    "https://www.instagram.com/thebadgecollective",
    "https://www.tiktok.com/@thebadgecollective",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB" className={`${cormorant.variable} ${inter.variable}`}>
      <body className="min-h-dvh bg-background text-foreground antialiased">
        <JsonLd data={storeSchema} />
        <SiteChrome
          announcement={
            <>
              {saleIsOn() ? <SaleBanner /> : null}
              <AnnouncementBar />
            </>
          }
          header={<Header />}
          footer={<Footer />}
          cartDrawer={<CartDrawer />}
        >
          {children}
        </SiteChrome>
      </body>
    </html>
  );
}
