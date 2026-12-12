import { Metadata } from "next"
import { notFound } from "next/navigation"
import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import ProductPreview from "@modules/products/components/product-preview"
import { getProductPrice } from "@lib/util/get-product-price"

export const revalidate = 60
export const metadata: Metadata = { title: "Promotions", description: "Parfums en promotion chez Elixir Parfumerie." }

export default async function Promotions(props: { params: Promise<{ countryCode: string }> }) {
  const { countryCode } = await props.params
  const region = await getRegion(countryCode)
  if (!region) notFound()
  const { response } = await listProducts({ countryCode, queryParams: { limit: 100 } as any })
  const sale = response.products.filter((p) => getProductPrice({ product: p }).cheapestPrice?.price_type === "sale")
  return (
    <div className="content-container py-16 small:py-24">
      <p className="eyebrow">Soldes d&apos;hiver</p>
      <h1 className="display-lg mt-3 mb-12">Promotions</h1>
      {sale.length === 0 ? <p className="text-ui-fg-muted">Aucune promotion en ce moment.</p> : (
        <ul className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 small:gap-x-8">
          {sale.map((p) => (<li key={p.id}><ProductPreview product={p} region={region} /></li>))}
        </ul>
      )}
    </div>
  )
}
