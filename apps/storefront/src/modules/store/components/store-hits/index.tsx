"use client"

import type { Hit } from "instantsearch.js"
import { useEffect, useRef } from "react"
import { useHits, useInstantSearch } from "react-instantsearch"

import useSearchSettled from "@lib/hooks/use-search-settled"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Text } from "@modules/common/components/ui"
import Image from "next/image"
import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import SearchPagination from "./pagination"
import HitPrice, { HitPricing } from "./price"

type ProductHit = Hit<
  {
    title: string | null
    handle: string | null
    thumbnail: string | null
  } & HitPricing
>

type StoreHitsProps = {
  hitsPerPage: number
  currencyCode: string
}

const StoreHits = ({ hitsPerPage, currencyCode }: StoreHitsProps) => {
  const { items } = useHits<ProductHit>()
  const { status, error, indexUiState } = useInstantSearch()
  const { isSearching, hasNoResultsYet } = useSearchSettled()

  const { page, ...refinements } = indexUiState
  const currentPage = page ?? 1
  const refinementKey = JSON.stringify(refinements)

  const settled = useRef({ page: currentPage, refinementKey })

  useEffect(() => {
    if (!isSearching) {
      settled.current = { page: currentPage, refinementKey }
    }
  }, [isSearching, currentPage, refinementKey])

  const isPagingOnly =
    refinementKey === settled.current.refinementKey &&
    currentPage !== settled.current.page

  const showSkeleton = hasNoResultsYet || (isSearching && isPagingOnly)

  if (status === "error") {
    return (
      <Text
        className="py-16 text-center text-ui-fg-error"
        data-testid="products-error"
      >
        Impossible de charger les produits{error?.message ? `\u00a0: ${error.message}` : "."}
      </Text>
    )
  }

  return (
    <>
      {showSkeleton ? (
        <SkeletonProductGrid numberOfProducts={hitsPerPage} />
      ) : !items.length ? (
        <Text
          className="py-16 text-center text-ui-fg-subtle"
          data-testid="no-products"
        >
          Aucun parfum ne correspond à ces filtres.
        </Text>
      ) : (
        <ul
          className="grid grid-cols-2 w-full lg:grid-cols-3 gap-x-4 gap-y-10 small:gap-x-8"
          data-testid="products-list"
        >
          {items.map((hit) =>
            hit.handle ? (
              <li key={hit.objectID}>
                <LocalizedClientLink href={`/products/${hit.handle}`} className="group block">
                  <div data-testid="product-wrapper">
                    <div className="relative aspect-[4/5] overflow-hidden bg-ivory-dark img-zoom">
                      {hit.thumbnail && <Image src={hit.thumbnail} alt={hit.title ?? ""} fill sizes="(max-width:768px) 50vw, 25vw" className="object-cover" />}
                    </div>
                    <div className="pt-4 text-center">
                      <p className="eyebrow !text-[10px] text-fg-muted">{(hit as any).brand ?? ""}</p>
                      <h3 className="font-display text-xl mt-1" data-testid="product-title">{hit.title}</h3>
                      <p className="text-xs text-ui-fg-muted mt-0.5">{[(hit as any).family, (hit as any).gender].filter(Boolean).join(" · ")}</p>
                      <div className="mt-2 flex justify-center"><HitPrice hit={hit} currencyCode={currencyCode} /></div>
                    </div>
                  </div>
                </LocalizedClientLink>
              </li>
            ) : null
          )}
        </ul>
      )}
      <SearchPagination />
    </>
  )
}

export default StoreHits
