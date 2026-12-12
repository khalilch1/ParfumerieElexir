import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { HttpTypes } from "@medusajs/types"
import Product from "../product-preview"
import Reveal from "@modules/common/components/reveal"

export default async function RelatedProducts({ product, countryCode }: { product: HttpTypes.StoreProduct; countryCode: string }) {
  const region = await getRegion(countryCode)
  if (!region) return null
  const { response } = await listProducts({ queryParams: { limit: 60, region_id: region.id } as any, countryCode })
  const m = (p: HttpTypes.StoreProduct) => (p.metadata ?? {}) as Record<string, string>
  const me = m(product)
  const score = (p: HttpTypes.StoreProduct) => (m(p).olfactive_family && m(p).olfactive_family === me.olfactive_family ? 2 : 0) + (m(p).brand === me.brand ? 1 : 0)
  const products = response.products
    .filter((p) => p.id !== product.id && p.handle !== "emballage-cadeau")
    .sort((a, b) => score(b) - score(a))
    .slice(0, 4)
  if (!products.length) return null
  return (
    <div>
      <Reveal className="text-center mb-12">
        <p className="eyebrow">Vous aimerez aussi</p>
        <h2 className="display-lg mt-3">Dans le même univers</h2>
      </Reveal>
      <ul className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 small:gap-x-8">
        {products.map((p) => (<li key={p.id}><Product product={p} region={region} /></li>))}
      </ul>
    </div>
  )
}
