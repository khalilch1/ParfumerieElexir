import React, { Suspense } from "react"
import { notFound } from "next/navigation"
import { HttpTypes } from "@medusajs/types"

import Gallery from "@modules/products/components/gallery"
import ProductActions from "@modules/products/components/product-actions"
import OlfactivePyramid from "@modules/products/components/olfactive-pyramid"
import Reviews, { getReviews } from "@modules/products/components/reviews"
import Stars from "@modules/products/components/reviews/stars"
import RelatedProducts from "@modules/products/components/related-products"
import SkeletonRelatedProducts from "@modules/skeletons/templates/skeleton-related-products"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import WishlistButton from "@modules/wishlist/components/wishlist-button"

type ProductTemplateProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  countryCode: string
}

const ProductTemplate = async ({ product, region, countryCode }: ProductTemplateProps) => {
  if (!product || !product.id) return notFound()
  const meta = (product.metadata ?? {}) as Record<string, string>
  const { average, total } = await getReviews(product.id)
  const images = (product.images ?? []).map((i) => ({ id: i.id, url: i.url }))

  return (
    <>
      <nav aria-label="Fil d'Ariane" className="content-container pt-6 text-xs text-ui-fg-muted">
        <ol className="flex flex-wrap gap-2">
          <li><LocalizedClientLink href="/" className="hover:text-ui-fg-base">Accueil</LocalizedClientLink></li><li aria-hidden>/</li>
          <li><LocalizedClientLink href="/store" className="hover:text-ui-fg-base">Parfums</LocalizedClientLink></li><li aria-hidden>/</li>
          <li aria-current="page" className="text-ui-fg-base">{product.title}</li>
        </ol>
      </nav>

      <div className="content-container grid small:grid-cols-[1.15fr_1fr] gap-10 small:gap-16 py-8 small:py-12" data-testid="product-container">
        <Gallery images={images} title={product.title} />
        <div className="small:sticky small:top-32 small:self-start">
          <p className="eyebrow">{meta.brand}</p>
          <div className="flex items-start justify-between gap-4">
            <h1 className="display-lg mt-2" data-testid="product-title-h1">{product.title}</h1>
            <WishlistButton productId={product.id} className="border hairline mt-3 shrink-0" />
          </div>
          {product.subtitle && <p className="font-display italic text-xl text-ui-fg-subtle mt-2">{product.subtitle}</p>}
          {total > 0 && (
            <a href="#avis" className="mt-4 inline-flex items-center gap-2 text-sm"><Stars value={average} /><span className="underline underline-offset-4">{total} avis</span></a>
          )}
          <div className="rule-gold my-6" />
          <ProductActions product={product} region={region} />
          <dl className="mt-8 grid grid-cols-2 gap-y-3 text-sm border-t hairline pt-6">
            {meta.olfactive_family && (<><dt className="text-ui-fg-muted">Famille olfactive</dt><dd>{meta.olfactive_family}</dd></>)}
            {meta.gender && (<><dt className="text-ui-fg-muted">Pour</dt><dd>{meta.gender}</dd></>)}
          </dl>
        </div>
      </div>

      <div className="content-container max-w-5xl">
        <section className="py-12 border-t hairline" aria-labelledby="desc">
          <p className="eyebrow">Le parfum</p>
          <h2 id="desc" className="display-md mt-2 mb-6">Description</h2>
          <p className="text-ui-fg-subtle leading-relaxed max-w-3xl">{product.description}</p>
        </section>
        <OlfactivePyramid metadata={meta} />
        {meta.ingredients && (
          <section className="py-12 border-t hairline" aria-labelledby="ingr">
            <h2 id="ingr" className="display-md mb-4">Ingrédients</h2>
            <p className="text-sm text-ui-fg-subtle max-w-3xl">{meta.ingredients}</p>
            <p className="text-xs text-ui-fg-muted mt-3">Contient des allergènes (linalol, limonène, géraniol). Tenir hors de portée des enfants. Ne pas appliquer sur peau irritée.</p>
          </section>
        )}
        <Reviews productId={product.id} />
      </div>

      <div className="content-container my-16 small:my-24" data-testid="related-products-container">
        <Suspense fallback={<SkeletonRelatedProducts />}>
          <RelatedProducts product={product} countryCode={countryCode} />
        </Suspense>
      </div>
    </>
  )
}

export default ProductTemplate
