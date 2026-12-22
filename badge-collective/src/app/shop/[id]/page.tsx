import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { getProduct, getProducts, type Product } from "@/lib/products";
import { withSale } from "@/lib/sale";
import { GoesUpNote } from "@/components/product/LastChance";
import { formatGBP } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  buildGroups,
  groupSlugOf,
  variantQuery,
  valueFromSlug,
  type ProductGroup,
} from "@/lib/groups";
import { Container } from "@/components/site/container";
import { ChromeRule } from "@/components/site/section";
import { AddToBag } from "@/components/product/AddToBag";
import { PackSelector } from "@/components/product/PackSelector";
import { FitmentSelector } from "@/components/product/FitmentSelector";
import { ProductGallery } from "@/components/product/ProductGallery";
import { VariantSelector, type VariantData } from "@/components/product/VariantSelector";
import { WhatsAppButton } from "@/components/site/whatsapp-button";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_URL, crawlableImageUrl } from "@/lib/seo/site-url";

type Params = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// Refresh product details from Stripe at most once a minute.
export const revalidate = 60;

export async function generateStaticParams() {
  const products = (await getProducts()).map((p) => withSale(p));
  const { groups } = buildGroups(products);
  // Ungrouped products keep their own page; each group gets one page per slug.
  // (Grouped variant ids resolve at runtime and redirect, so aren't prerendered.)
  const ids = products.filter((p) => !p.group).map((p) => p.id);
  const slugs = groups.map((g) => g.slug);
  return [...new Set([...ids, ...slugs])].map((id) => ({ id }));
}

function toVariantData(v: Product): VariantData {
  return {
    id: v.id,
    priceId: v.priceId,
    name: v.name,
    image: v.image,
    images: v.images && v.images.length > 0 ? v.images : [v.image],
    unitAmount: v.unitAmount,
    goesUpTo: v.goesUpTo,
    stock: v.stock,
    options: v.options ?? {},
    description: v.description,
  };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;

  const products = (await getProducts()).map((p) => withSale(p));
  const { groups } = buildGroups(products);
  const group = groups.find((g) => g.slug === id);
  if (group) {
    return {
      title: group.name,
      description: `${group.name} — choose your options. ${group.variants.length} to pick from, ${group.samePrice ? formatGBP(group.fromPrice) : `from ${formatGBP(group.fromPrice)}`}.`,
      alternates: { canonical: `/shop/${group.slug}` },
      openGraph: {
        title: group.name,
        description: group.name,
        images: [{ url: group.image, width: 1100, height: 1100 }],
      },
    };
  }

  const product = await getProduct(id);
  if (!product) return { title: "Badge not found" };
  if (product.group) {
    return { title: product.group, alternates: { canonical: `/shop/${groupSlugOf(product)}` } };
  }

  return {
    title: product.name,
    description: product.description,
    alternates: { canonical: `/shop/${product.id}` },
    openGraph: {
      title: product.name,
      description: product.description,
      images: [{ url: product.image, width: 1100, height: 1100 }],
    },
  };
}

/** The grouped-listing view: breadcrumb + option buttons + per-variant schema. */
function GroupView({
  group,
  initial,
}: {
  group: ProductGroup;
  initial: Record<string, string>;
}) {
  const groupUrl = `${SITE_URL}/shop/${group.slug}`;
  const images = [
    ...(group.cover ? [group.cover] : []),
    ...group.variants.flatMap((v) => (v.images && v.images.length > 0 ? v.images : [v.image])),
  ]
    .map(crawlableImageUrl);

  // Keep one offer per variant (own price, stock and URL incl. ?options) so
  // Google Merchant Center / rich results stay per-variant.
  const offers = group.variants.map((v) => ({
    "@type": "Offer",
    priceCurrency: "GBP",
    price: (v.unitAmount / 100).toFixed(2),
    availability:
      v.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    itemCondition: "https://schema.org/NewCondition",
    url: `${groupUrl}${variantQuery(v)}`,
    sku: v.id,
    seller: { "@type": "Organization", name: "The Badge Collective" },
    shippingDetails: {
      "@type": "OfferShippingDetails",
      shippingRate: { "@type": "MonetaryAmount", value: "3.99", currency: "GBP" },
      shippingDestination: { "@type": "DefinedRegion", addressCountry: "GB" },
    },
  }));

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: group.name,
    description: group.name,
    image: images,
    sku: group.slug,
    url: groupUrl,
    brand: { "@type": "Brand", name: "The Badge Collective" },
    offers,
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Shop", item: `${SITE_URL}/shop` },
      { "@type": "ListItem", position: 2, name: group.name, item: groupUrl },
    ],
  };

  return (
    <div className="py-10 sm:py-14">
      <JsonLd data={productSchema} />
      <JsonLd data={breadcrumbSchema} />
      <Container>
        <nav aria-label="Breadcrumb" className="label-caps flex items-center gap-2 text-muted-foreground/70">
          <Link href="/shop" className="transition-colors duration-300 hover:text-foreground">
            Shop
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-muted-foreground">{group.name}</span>
        </nav>

        <VariantSelector
          groupName={group.name}
          variants={group.variants.map(toVariantData)}
          initial={initial}
          cover={group.cover}
        />

        {/* Source request */}
        <div className="mt-12 max-w-xl rounded-md border border-border bg-surface/50 p-6">
          <h2 className="font-serif text-lg text-foreground">
            Can&apos;t find what you&apos;re looking for?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Message us on WhatsApp and we&apos;ll do our best to source it.
          </p>
          <div className="mt-5">
            <WhatsAppButton
              variant="outline"
              size="default"
              message={`Hi Badge Collective, I'm looking for a specific badge: `}
              label="Message us on WhatsApp"
            />
          </div>
        </div>
      </Container>
    </div>
  );
}

export default async function ProductPage({ params, searchParams }: Params) {
  const { id } = await params;

  // 1) A grouped listing? (/shop/<group_slug>)
  const products = (await getProducts()).map((p) => withSale(p));
  const { groups } = buildGroups(products);
  const group = groups.find((g) => g.slug === id);
  if (group) {
    const sp = (await searchParams) ?? {};
    const initial: Record<string, string> = {};
    for (const [type, values] of Object.entries(group.valuesByType)) {
      const raw = sp[type];
      if (typeof raw === "string") {
        const match = valueFromSlug(values, raw);
        if (match) initial[type] = match;
      }
    }
    return <GroupView group={group} initial={initial} />;
  }

  // 2) A single product id. A grouped variant id redirects to its group page.
  const found = await getProduct(id);
  if (!found) notFound();
  const product = withSale(found);
  if (product.group) {
    redirect(`/shop/${groupSlugOf(product)}${variantQuery(product)}`);
  }

  const inStock = product.stock > 0;
  const lowStock = inStock && product.stock <= 5;

  // Structured data so Google can show price and stock in search results.
  const productUrl = `${SITE_URL}/shop/${product.id}`;
  const images = (
    product.images && product.images.length > 0 ? product.images : [product.image]
  ).map(crawlableImageUrl);
  const availability = inStock
    ? "https://schema.org/InStock"
    : "https://schema.org/OutOfStock";
  const variantPrices =
    product.fitments && product.fitments.length > 0
      ? product.fitments.map((f) => f.amount)
      : product.packs && product.packs.length > 0
        ? product.packs.map((p) => p.amount)
        : [];
  const offers =
    variantPrices.length > 1
      ? {
          "@type": "AggregateOffer",
          priceCurrency: "GBP",
          lowPrice: (Math.min(...variantPrices) / 100).toFixed(2),
          highPrice: (Math.max(...variantPrices) / 100).toFixed(2),
          offerCount: variantPrices.length,
          availability,
          url: productUrl,
        }
      : {
          "@type": "Offer",
          priceCurrency: "GBP",
          price: (product.unitAmount / 100).toFixed(2),
          availability,
          itemCondition: "https://schema.org/NewCondition",
          url: productUrl,
          seller: { "@type": "Organization", name: "The Badge Collective" },
          shippingDetails: {
            "@type": "OfferShippingDetails",
            shippingRate: { "@type": "MonetaryAmount", value: "3.99", currency: "GBP" },
            shippingDestination: { "@type": "DefinedRegion", addressCountry: "GB" },
          },
        };
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description || product.name,
    image: images,
    sku: product.id,
    url: productUrl,
    brand: { "@type": "Brand", name: "The Badge Collective" },
    offers,
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Shop", item: `${SITE_URL}/shop` },
      { "@type": "ListItem", position: 2, name: product.name, item: productUrl },
    ],
  };

  return (
    <div className="py-10 sm:py-14">
      <JsonLd data={productSchema} />
      <JsonLd data={breadcrumbSchema} />
      <Container>
        <nav aria-label="Breadcrumb" className="label-caps flex items-center gap-2 text-muted-foreground/70">
          <Link href="/shop" className="transition-colors duration-300 hover:text-foreground">
            Shop
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-muted-foreground">{product.name}</span>
        </nav>

        <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Image gallery */}
          <ProductGallery
            images={
              product.images && product.images.length > 0
                ? product.images
                : [product.image]
            }
            name={product.name}
            inStock={inStock}
          />

          {/* Details */}
          <div className="flex flex-col">
            <h1 className="font-serif text-3xl font-medium leading-tight tracking-tight text-foreground sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-4 text-2xl tabular-nums text-chrome">
              {product.pricingMode === "packs"
                ? `From ${formatGBP(product.unitAmount)}`
                : formatGBP(product.unitAmount)}
            </p>
            {product.goesUpTo ? <GoesUpNote to={product.goesUpTo} className="mt-2 text-sm" /> : null}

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
                    ? `In stock, only ${product.stock} left`
                    : "In stock"
                  : "Sold out"}
              </span>
            </div>

            <ChromeRule className="my-7 opacity-60" />

          <p className="whitespace-pre-line text-base leading-relaxed text-muted-foreground">
              {product.description}
            </p>

            <div className="mt-9">
              {inStock ? (
                product.pricingMode === "packs" &&
                product.packs &&
                product.packs.length > 0 ? (
                  <PackSelector
                    product={{
                      id: product.id,
                      name: product.name,
                      image: product.image,
                    }}
                    packs={product.packs}
                    custom={product.custom ?? null}
                    stock={product.stock}
                  />
                ) : product.pricingMode === "fitment" &&
                  product.fitments &&
                  product.fitments.length > 0 ? (
                  <FitmentSelector
                    product={{
                      id: product.id,
                      name: product.name,
                      image: product.image,
                    }}
                    fitments={product.fitments}
                  />
                ) : (
                  <AddToBag
                    product={{
                      id: product.id,
                      priceId: product.priceId,
                      name: product.name,
                      image: product.image,
                      unitAmount: product.unitAmount,
                      stock: product.stock,
                    }}
                  />
                )
              ) : (
                <div className="flex flex-col gap-4">
                  <p className="text-sm text-muted-foreground">
                    This one has sold out. We can let you know if another comes
                    in, or try to source it for you.
                  </p>
                  <WhatsAppButton
                    message={`Hi Badge Collective, do you have the ${product.name} back in stock?`}
                    label="Notify me via WhatsApp"
                  />
                </div>
              )}
            </div>

            {/* Source request */}
            <div className="mt-12 rounded-md border border-border bg-surface/50 p-6">
              <h2 className="font-serif text-lg text-foreground">
                Can&apos;t find what you&apos;re looking for?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Message us on WhatsApp and we&apos;ll do our best to source it.
              </p>
              <div className="mt-5">
                <WhatsAppButton
                  variant="outline"
                  size="default"
                  message={`Hi Badge Collective, I'm looking for a specific badge: `}
                  label="Message us on WhatsApp"
                />
              </div>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
