"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Image from "next/image"
import { HttpTypes } from "@medusajs/types"
import { listProducts } from "@lib/data/products"
import { getProductPrice } from "@lib/util/get-product-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useWishlist } from "../use-wishlist"
import WishlistButton from "./wishlist-button"

export default function WishlistPage() {
  const { ids } = useWishlist()
  const { countryCode } = useParams() as { countryCode: string }
  const [products, setProducts] = useState<HttpTypes.StoreProduct[] | null>(null)

  useEffect(() => {
    if (!ids.length) { setProducts([]); return }
    listProducts({ countryCode, queryParams: { id: ids, limit: 100 } as any }).then(({ response }) => setProducts(response.products))
  }, [ids.join(","), countryCode]) // eslint-disable-line

  if (products === null) return <p className="text-ui-fg-muted">Chargement…</p>
  if (!products.length) return (
    <div data-testid="wishlist-empty">
      <p className="text-ui-fg-muted mb-6">Vous n&apos;avez pas encore de favoris. Touchez le cœur d&apos;un parfum pour le retrouver ici.</p>
      <LocalizedClientLink href="/store" className="btn-luxe">Découvrir les parfums</LocalizedClientLink>
    </div>
  )
  return (
    <ul className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 small:gap-x-8" data-testid="wishlist-list">
      {products.map((p) => {
        const price = getProductPrice({ product: p }).cheapestPrice
        return (
          <li key={p.id} className="relative">
            <LocalizedClientLink href={`/products/${p.handle}`} className="block group">
              <div className="relative aspect-[4/5] bg-ivory-dark overflow-hidden img-zoom">{p.thumbnail && <Image src={p.thumbnail} alt={p.title} fill sizes="25vw" className="object-cover" />}</div>
              <h3 className="font-display text-xl text-center mt-4">{p.title}</h3>
              <p className="text-center text-sm mt-1">{price?.calculated_price}</p>
            </LocalizedClientLink>
            <WishlistButton productId={p.id} className="absolute right-3 top-3" />
          </li>
        )
      })}
    </ul>
  )
}
