import { Metadata } from "next"
import Image from "next/image"

import Hero from "@modules/home/components/hero"
import ProductRail from "@modules/home/components/product-rail"
import LatestReviews from "@modules/home/components/latest-reviews"
import FlashSale from "@modules/home/components/flash-sale"
import Reveal from "@modules/common/components/reveal"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { listCollections } from "@lib/data/collections"
import { listCategories } from "@lib/data/categories"
import { getRegion, listRegions } from "@lib/data/regions"
import { toJsonLd } from "@lib/util/product-structured-data"
import { getSiteOrigin, STORE_NAME } from "@lib/util/site"
import { buildRegionsReturnPolicies } from "@lib/util/store-policies"
import { BRAND, FAMILY_IMAGES } from "@lib/brand"
import { sdk } from "@lib/config"

export const revalidate = 60

export const metadata: Metadata = {
  title: "Elixir Parfumerie — Parfums de création, Casablanca",
  description:
    "Découvrez Elixir Parfumerie : eaux de parfum, extraits et coffrets cadeaux. Livraison partout au Maroc, offerte dès 1 000 MAD. Paiement à la livraison.",
}

const USPS = [
  ["Livraison offerte", `dès ${BRAND.freeShippingThreshold.toLocaleString("fr-FR")} MAD`],
  ["Échantillons offerts", "avec chaque commande"],
  ["Emballage cadeau", "et message personnalisé"],
  ["Paiement à la livraison", "ou par carte, en toute sécurité"],
]

export default async function Home(props: { params: Promise<{ countryCode: string }> }) {
  const { countryCode } = await props.params
  const region = await getRegion(countryCode)
  const { collections } = await listCollections({ fields: "id, handle, title" })
  if (!collections || !region) return null

  const banner = await sdk.client.fetch<{ banners: any[] }>("/store/banners", { query: { key: "hero" }, next: { revalidate: 60 } } as any).then((r) => r.banners[0]).catch(() => null)
  const [origin, regions, categories] = await Promise.all([
    getSiteOrigin(),
    listRegions(),
    listCategories({ fields: "id,name,handle,parent_category_id" }),
  ])
  const col = (h: string) => collections.find((c) => c.handle === h)
  const families = (categories ?? []).filter((c) => c.parent_category_id && FAMILY_IMAGES[c.handle])
  const returnPolicies = buildRegionsReturnPolicies(regions)
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: STORE_NAME,
      url: origin,
      email: BRAND.email,
      address: { "@type": "PostalAddress", addressLocality: "Casablanca", addressCountry: "MA" },
      ...(returnPolicies.length ? { hasMerchantReturnPolicy: returnPolicies } : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: STORE_NAME,
      url: `${origin}/${countryCode}`,
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: `${origin}/${countryCode}/search?q={search_term_string}` },
        "query-input": "required name=search_term_string",
      },
    },
  ]

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(structuredData) }} />
      <Hero banner={banner} />

      <section aria-label="Nos engagements" className="border-b hairline">
        <ul className="content-container grid grid-cols-2 lg:grid-cols-4 gap-y-6 py-8 text-center">
          {USPS.map(([t, s]) => (
            <li key={t}>
              <p className="text-[11px] tracking-[0.22em] uppercase">{t}</p>
              <p className="text-xs text-ui-fg-muted mt-1">{s}</p>
            </li>
          ))}
        </ul>
      </section>

      <FlashSale />

      <ProductRail eyebrow="Fraîchement créés" title="Nouveautés" collectionId={col("nouveautes")?.id} href="/collections/nouveautes" region={region} />

      {families.length > 0 && (
        <section className="bg-noir text-ivory py-20 small:py-28" aria-labelledby="familles">
          <div className="content-container">
            <Reveal className="text-center mb-12">
              <p className="eyebrow !text-gold">Univers olfactifs</p>
              <h2 id="familles" className="display-lg mt-3">Choisissez votre famille</h2>
            </Reveal>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 small:gap-4">
              {families.map((f, i) => (
                <Reveal key={f.id} delay={i * 0.06}>
                  <LocalizedClientLink href={`/categories/familles-olfactives/${f.handle}`} className="group block relative aspect-[4/5] overflow-hidden img-zoom">
                    <Image src={FAMILY_IMAGES[f.handle]} alt="" fill sizes="(max-width:768px) 50vw, 16vw" className="object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-noir/80 to-transparent" />
                    <span className="absolute inset-x-0 bottom-0 p-4 font-display text-xl text-center">{f.name}</span>
                  </LocalizedClientLink>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <ProductRail eyebrow="Les plus aimés" title="Best-sellers" collectionId={col("best-sellers")?.id} href="/collections/best-sellers" region={region} />

      <section className="content-container grid lg:grid-cols-2 gap-10 lg:gap-20 items-center py-10 small:py-20" aria-labelledby="histoire">
        <Reveal className="relative aspect-[7/5] overflow-hidden">
          <Image src="/images/story.jpg" alt="Flacons de la maison Elixir" fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />
        </Reveal>
        <Reveal delay={0.15}>
          <p className="eyebrow">Notre histoire</p>
          <h2 id="histoire" className="display-lg mt-3">Un savoir-faire<br />né à Casablanca</h2>
          <div className="rule-gold my-7" />
          <p className="text-ui-fg-subtle leading-relaxed max-w-lg">
            Elixir Parfumerie réunit des artisans parfumeurs autour d&apos;une idée simple : composer des parfums rares avec des matières
            nobles — rose de Damas, oud, safran, fleur d&apos;oranger — et les offrir dans des flacons pensés comme des objets d&apos;art.
          </p>
          <p className="text-ui-fg-subtle leading-relaxed max-w-lg mt-4">
            Chaque fragrance est macérée plusieurs semaines, puis assemblée à la main dans notre atelier.
          </p>
          <LocalizedClientLink href="/a-propos" className="btn-luxe btn-luxe-outline mt-9">Notre savoir-faire</LocalizedClientLink>
        </Reveal>
      </section>

      <section className="bg-noir text-ivory mt-16" aria-labelledby="coffrets">
        <div className="grid lg:grid-cols-2">
          <div className="relative aspect-[7/5] lg:aspect-auto lg:min-h-[560px] overflow-hidden">
            <Image src="/images/gifts.jpg" alt="Coffret cadeau Elixir" fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />
          </div>
          <Reveal className="flex flex-col justify-center p-10 small:p-20">
            <p className="eyebrow !text-gold">Offrir</p>
            <h2 id="coffrets" className="display-lg mt-3">Coffrets cadeaux</h2>
            <p className="mt-6 text-ivory/75 max-w-md leading-relaxed">
              Écrins gravés, emballage cadeau soigné et message personnalisé : offrez une émotion olfactive, ou une carte cadeau pour laisser le choix.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <LocalizedClientLink href="/collections/coffrets-cadeaux" className="btn-luxe" style={{ background: "#B8975A", borderColor: "#B8975A", color: "#0E0E0E" }}>Voir les coffrets</LocalizedClientLink>
              <LocalizedClientLink href="/categories/echantillons" className="btn-luxe btn-luxe-light">Échantillons</LocalizedClientLink>
            </div>
          </Reveal>
        </div>
      </section>

      <LatestReviews />
    </>
  )
}
