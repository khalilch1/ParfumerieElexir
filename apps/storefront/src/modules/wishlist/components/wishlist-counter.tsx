"use client"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useWishlist } from "../use-wishlist"

export default function WishlistCounter() {
  const { ids } = useWishlist()
  return (
    <LocalizedClientLink href="/favoris" className="link-underline hover:text-gold-dark" aria-label="Mes favoris" data-testid="nav-wishlist-link">
      Favoris{ids.length ? ` (${ids.length})` : ""}
    </LocalizedClientLink>
  )
}
