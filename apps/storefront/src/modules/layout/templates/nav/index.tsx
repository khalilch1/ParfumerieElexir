import { Suspense } from "react"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CartButton from "@modules/layout/components/cart-button"
import Search from "@modules/layout/components/search"
import MobileMenu from "@modules/layout/components/mobile-menu"
import WishlistCounter from "@modules/wishlist/components/wishlist-counter"
import { BRAND, NAV_LINKS } from "@lib/brand"

export default async function Nav() {
  return (
    <div className="sticky top-0 inset-x-0 z-50">
      <div className="bg-noir text-ivory text-center text-[11px] tracking-[0.22em] uppercase py-2 px-4" data-testid="announcement-bar">
        Livraison offerte dès {BRAND.freeShippingThreshold.toLocaleString("fr-FR")} MAD · Échantillons offerts · Paiement à la livraison
      </div>
      <header className="relative bg-ivory/95 backdrop-blur border-b hairline">
        <nav className="content-container flex items-center justify-between h-16 small:h-20 text-[13px]" aria-label="Navigation principale">
          <div className="flex-1 basis-0 flex items-center gap-x-7">
            <MobileMenu />
            <div className="hidden small:flex gap-x-7 tracking-wide">
              {NAV_LINKS.slice(0, 4).map((l) => (
                <LocalizedClientLink key={l.href} href={l.href} className="link-underline whitespace-nowrap">
                  {l.label}
                </LocalizedClientLink>
              ))}
            </div>
          </div>

          <LocalizedClientLink href="/" className="text-center leading-none" data-testid="nav-store-link" aria-label="Elixir Parfumerie — accueil">
            <span className="block font-display text-2xl small:text-3xl tracking-[0.38em] pl-[0.38em]">ELIXIR</span>
            <span className="block text-[8px] small:text-[9px] tracking-[0.5em] pl-[0.5em] mt-1 text-gold-dark">PARFUMERIE</span>
          </LocalizedClientLink>

          <div className="flex-1 basis-0 flex items-center justify-end gap-x-5 small:gap-x-7">
            <div className="hidden small:flex gap-x-7">
              {NAV_LINKS.slice(4, 6).map((l) => (
                <LocalizedClientLink key={l.href} href={l.href} className="link-underline whitespace-nowrap">
                  {l.label}
                </LocalizedClientLink>
              ))}
            </div>
            <Search />
            <div className="hidden small:flex items-center gap-x-7">
              <WishlistCounter />
              <LocalizedClientLink className="link-underline" href="/account" data-testid="nav-account-link">
                Compte
              </LocalizedClientLink>
            </div>
            <Suspense
              fallback={
                <LocalizedClientLink className="flex gap-2" href="/cart" data-testid="nav-cart-link">
                  Panier (0)
                </LocalizedClientLink>
              }
            >
              <CartButton />
            </Suspense>
          </div>
        </nav>
      </header>
    </div>
  )
}
