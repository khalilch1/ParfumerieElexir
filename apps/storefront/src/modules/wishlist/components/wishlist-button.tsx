"use client"

import { useWishlist } from "../use-wishlist"

export default function WishlistButton({ productId, className = "" }: { productId: string; className?: string }) {
  const { has, toggle } = useWishlist()
  const active = has(productId)
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? "Retirer des favoris" : "Ajouter aux favoris"}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(productId) }}
      className={`h-9 w-9 grid place-items-center rounded-full bg-ivory/90 hover:bg-ivory transition ${className}`}
      data-testid="wishlist-toggle"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill={active ? "#B8975A" : "none"} stroke={active ? "#B8975A" : "#0E0E0E"} strokeWidth="1.3">
        <path d="M12 21s-7.5-4.6-9.5-9.2C1.2 8.5 3 5 6.3 5c2 0 3.2 1 3.7 2 .5-1 1.7-2 3.7-2C17 5 18.8 8.5 17.5 11.8 15.5 16.4 12 21 12 21z" transform="translate(1 0)" />
      </svg>
    </button>
  )
}
