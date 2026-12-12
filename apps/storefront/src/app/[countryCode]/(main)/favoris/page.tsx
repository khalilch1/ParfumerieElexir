import { Metadata } from "next"
import Wishlist from "@modules/wishlist/components/wishlist-page"

export const metadata: Metadata = { title: "Mes favoris", robots: { index: false } }

export default function FavorisPage() {
  return (
    <div className="content-container py-16 small:py-24">
      <p className="eyebrow">Ma sélection</p>
      <h1 className="display-lg mt-3 mb-12">Mes favoris</h1>
      <Wishlist />
    </div>
  )
}
