import { Metadata } from "next"
import { notFound } from "next/navigation"
import { sdk } from "@lib/config"
import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import ProductPreview from "@modules/products/components/product-preview"

export const revalidate = 60

const getBrand = async (handle: string) => {
  const { brands } = await sdk.client.fetch<{ brands: { id: string; name: string; handle: string }[] }>("/store/brands", { next: { revalidate: 60 } } as any).catch(() => ({ brands: [] }))
  return brands.find((b) => b.handle === handle)
}

export async function generateMetadata(props: { params: Promise<{ handle: string }> }): Promise<Metadata> {
  const b = await getBrand((await props.params).handle)
  return b ? { title: b.name, description: `Les parfums ${b.name} chez Elixir Parfumerie.` } : {}
}

export default async function BrandPage(props: { params: Promise<{ countryCode: string; handle: string }> }) {
  const { countryCode, handle } = await props.params
  const [brand, region] = await Promise.all([getBrand(handle), getRegion(countryCode)])
  if (!brand || !region) notFound()
  const { response } = await listProducts({ countryCode, queryParams: { limit: 60, type_id: [brand.id] } as any })
  return (
    <div className="content-container py-16 small:py-24">
      <p className="eyebrow">Marque</p>
      <h1 className="display-lg mt-3 mb-12">{brand.name}</h1>
      <ul className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 small:gap-x-8">
        {response.products.map((p) => (<li key={p.id}><ProductPreview product={p} region={region} /></li>))}
      </ul>
    </div>
  )
}
