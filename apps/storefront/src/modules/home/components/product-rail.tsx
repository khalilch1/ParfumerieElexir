import { listProducts } from "@lib/data/products"
import { HttpTypes } from "@medusajs/types"
import ProductPreview from "@modules/products/components/product-preview"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Reveal from "@modules/common/components/reveal"

export default async function ProductRail({
  title, eyebrow, collectionId, href, region, limit = 4,
}: {
  title: string; eyebrow: string; collectionId?: string; href: string; region: HttpTypes.StoreRegion; limit?: number
}) {
  const { response } = await listProducts({
    regionId: region.id,
    queryParams: { limit, ...(collectionId ? { collection_id: [collectionId] } : {}) } as any,
  })
  if (!response.products.length) return null
  return (
    <section className="content-container py-20 small:py-28">
      <Reveal className="flex items-end justify-between gap-6 mb-10 small:mb-14">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2 className="display-lg mt-3">{title}</h2>
        </div>
        <LocalizedClientLink href={href} className="link-underline text-xs tracking-[0.2em] uppercase hidden sm:block">Voir tout</LocalizedClientLink>
      </Reveal>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 small:gap-x-8">
        {response.products.map((p, i) => (
          <Reveal key={p.id} delay={i * 0.08}><ProductPreview product={p} region={region} /></Reveal>
        ))}
      </div>
    </section>
  )
}
