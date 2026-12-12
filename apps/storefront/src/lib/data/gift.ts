"use server"

import { listProducts } from "./products"
import { GIFT_WRAP_HANDLE } from "@lib/brand"


/** Variante du produit « Emballage cadeau » (service ajouté au panier). */
export async function getGiftWrapVariantId(countryCode: string) {
  const { response } = await listProducts({ countryCode, queryParams: { handle: GIFT_WRAP_HANDLE } as any })
  const v = response.products[0]?.variants?.[0]
  const price = (v as any)?.calculated_price?.calculated_amount as number | undefined
  return v ? { id: v.id, price: price ?? 50 } : null
}
