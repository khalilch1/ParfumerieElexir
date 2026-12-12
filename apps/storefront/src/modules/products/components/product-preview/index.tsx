import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import WishlistButton from "@modules/wishlist/components/wishlist-button"
import Image from "next/image"

export default async function ProductPreview({
  product,
}: {
  product: HttpTypes.StoreProduct
  isFeatured?: boolean
  region?: HttpTypes.StoreRegion
}) {
  const { cheapestPrice } = getProductPrice({ product })
  const first = product.thumbnail || product.images?.[0]?.url
  const second = product.images?.[1]?.url
  const tags = (product.tags ?? []).map((t) => t.value)
  const meta = (product.metadata ?? {}) as Record<string, string>
  const onSale = cheapestPrice?.price_type === "sale"
  const badge = onSale ? `−${cheapestPrice?.percentage_diff} %` : tags.includes("Nouveau") ? "Nouveau" : tags.includes("Best-seller") ? "Best-seller" : null
  const soldOut = (product.variants ?? []).length > 0 && (product.variants ?? []).every(
    (v) => v.manage_inventory && !v.allow_backorder && (v.inventory_quantity ?? 0) <= 0
  )

  return (
    <article className="group relative" data-testid="product-wrapper">
      <LocalizedClientLink href={`/products/${product.handle}`} className="block" aria-label={product.title}>
        <div className="relative aspect-[4/5] overflow-hidden bg-ivory-dark">
          {first && (
            <Image src={first} alt={product.title} fill sizes="(max-width:768px) 50vw, 25vw"
              className={`object-cover transition duration-[1400ms] ease-out ${second ? "group-hover:opacity-0" : "group-hover:scale-105"}`} />
          )}
          {second && (
            <Image src={second} alt="" fill sizes="(max-width:768px) 50vw, 25vw"
              className="object-cover opacity-0 scale-105 transition duration-[1400ms] ease-out group-hover:opacity-100 group-hover:scale-100" aria-hidden />
          )}
          {badge && (
            <span className="absolute left-3 top-3 bg-noir text-ivory text-[10px] tracking-[0.2em] uppercase px-2.5 py-1">{badge}</span>
          )}
          {soldOut && (
            <span className="absolute inset-x-0 bottom-0 bg-ivory/90 text-center text-[11px] tracking-[0.2em] uppercase py-2">Rupture de stock</span>
          )}
        </div>
        <div className="pt-4 text-center">
          <p className="eyebrow !text-[10px] !tracking-[0.25em] text-fg-muted">{meta.brand ?? ""}</p>
          <h3 className="font-display text-xl mt-1" data-testid="product-title">{product.title}</h3>
          <p className="text-xs text-ui-fg-muted mt-0.5">{[meta.olfactive_family, meta.gender].filter(Boolean).join(" · ")}</p>
          {cheapestPrice && (
            <p className="mt-2 text-sm" data-testid="price">
              <span className="text-ui-fg-muted text-xs mr-1">À partir de</span>
              {onSale && <span className="line-through text-ui-fg-muted mr-2" data-testid="original-price">{cheapestPrice.original_price}</span>}
              <span className={onSale ? "text-gold-dark" : ""}>{cheapestPrice.calculated_price}</span>
            </p>
          )}
        </div>
      </LocalizedClientLink>
      <WishlistButton productId={product.id!} className="absolute right-3 top-3" />
    </article>
  )
}
