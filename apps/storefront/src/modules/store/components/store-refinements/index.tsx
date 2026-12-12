"use client"

import { useSortBy } from "react-instantsearch"

import FilterRadioGroup from "@modules/common/components/filter-radio-group"
import { getSortOptions } from "./attributes"
import CurrentRefinements from "./current-refinements"
import OnSaleToggle from "./on-sale-toggle"
import PriceRange from "./price-range"
import RefinementGroup from "./refinement-group"

const SortProducts = ({ currencyCode }: { currencyCode: string }) => {
  const items = getSortOptions(currencyCode)
  const { currentRefinement, refine } = useSortBy({ items })
  return (
    <FilterRadioGroup title="Trier par" items={items} value={currentRefinement} handleChange={refine} data-testid="sort-by-container" />
  )
}

const StoreRefinements = ({ currencyCode }: { currencyCode: string }) => (
  <aside aria-label="Filtres" className="small:w-[260px] small:shrink-0 small:pr-10 mb-8">
    <details className="small:open group" open>
      <summary className="small:hidden list-none cursor-pointer btn-luxe btn-luxe-outline w-full mb-6">Filtrer & trier</summary>
      <div className="flex flex-col gap-10">
        <SortProducts currencyCode={currencyCode} />
        <CurrentRefinements currencyCode={currencyCode} />
        <RefinementGroup attribute="brand" title="Marque" />
        <RefinementGroup attribute="category" title="Famille olfactive" />
        <RefinementGroup attribute="gender" title="Genre" />
        <RefinementGroup attribute="size" title="Contenance" />
        <RefinementGroup attribute="concentration" title="Concentration" />
        <PriceRange currencyCode={currencyCode} />
        <RefinementGroup attribute="notes" title="Notes" />
        <OnSaleToggle currencyCode={currencyCode} />
      </div>
    </details>
  </aside>
)

export default StoreRefinements
