import { PRODUCT_INDEX_NAME, priceAttribute } from "@lib/search-client"

export const OPTION_VALUES_ATTRIBUTE = "option_values"
export const CATEGORY_ATTRIBUTE = "category"
// L'index appelle les tags d'un produit « labels ».
export const LABELS_ATTRIBUTE = "labels"

export const getSortOptions = (currencyCode: string) => {
  const minPrice = priceAttribute("min_price", currencyCode)
  return [
    { value: PRODUCT_INDEX_NAME, label: "Pertinence" },
    { value: `${PRODUCT_INDEX_NAME}/sort/created_at:desc`, label: "Nouveautés" },
    { value: `${PRODUCT_INDEX_NAME}/sort/${minPrice}:asc`, label: "Prix croissant" },
    { value: `${PRODUCT_INDEX_NAME}/sort/${minPrice}:desc`, label: "Prix décroissant" },
    { value: `${PRODUCT_INDEX_NAME}/sort/title:asc`, label: "Nom : A → Z" },
  ]
}
