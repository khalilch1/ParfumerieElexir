"use client"

import * as Dialog from "@radix-ui/react-dialog"
import Image from "next/image"
import { useParams, usePathname } from "next/navigation"
import { useCallback, useEffect, useRef, useState, useTransition } from "react"
import { HttpTypes } from "@medusajs/types"

import { addToCart, deleteLineItem, retrieveCart, updateCart, updateLineItem } from "@lib/data/cart"
import { getGiftWrapVariantId } from "@lib/data/gift"
import { CART_UPDATED_EVENT, notifyCartUpdated } from "@lib/util/cart-events"
import { convertToLocale } from "@lib/util/money"
import { BRAND, GIFT_WRAP_HANDLE } from "@lib/brand"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const isWrap = (i: HttpTypes.StoreCartLineItem) => i.product_handle === GIFT_WRAP_HANDLE
const countItems = (cart?: HttpTypes.StoreCart | null) => cart?.items?.filter((i) => !isWrap(i)).reduce((a, i) => a + i.quantity, 0) || 0

/** Tiroir panier : quantités, barre de progression « livraison offerte », emballage cadeau et message. */
export default function CartDropdown({ cart: serverCart }: { cart?: HttpTypes.StoreCart | null }) {
  const { countryCode } = useParams() as { countryCode: string }
  const pathname = usePathname()
  const [clientCart, setClientCart] = useState<HttpTypes.StoreCart | null>(null)
  const cart = serverCart ?? clientCart
  const [open, setOpen] = useState(false)
  const [pending, start] = useTransition()
  const [message, setMessage] = useState("")
  const last = useRef<number | null>(null)
  const total = countItems(cart)

  const load = useCallback(() => retrieveCart().then((c) => { setClientCart(c); return c }).catch(() => null), [])

  useEffect(() => {
    load().then((c) => { last.current = countItems(c); setMessage(((c?.metadata as any)?.gift_message as string) ?? "") })
    window.addEventListener(CART_UPDATED_EVENT, load)
    return () => window.removeEventListener(CART_UPDATED_EVENT, load)
  }, [load])

  // Ouvre le tiroir quand un article est ajouté (hors page panier / paiement).
  useEffect(() => {
    if (last.current !== null && total > last.current && !pathname.includes("/cart") && !pathname.includes("/checkout")) setOpen(true)
    last.current = total
  }, [total, pathname])

  const items = (cart?.items ?? []).filter((i) => !isWrap(i)).sort((a, b) => ((a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1))
  const wrapItem = (cart?.items ?? []).find(isWrap)
  const itemsTotal = items.reduce((s, i) => s + (i.total ?? i.unit_price * i.quantity), 0)
  const remaining = Math.max(0, BRAND.freeShippingThreshold - itemsTotal)
  const progress = Math.min(100, (itemsTotal / BRAND.freeShippingThreshold) * 100)
  const cur = cart?.currency_code ?? "mad"

  const mutate = (fn: () => Promise<unknown>) => start(async () => { await fn(); notifyCartUpdated() })
  const toggleWrap = (on: boolean) => mutate(async () => {
    if (on) { const v = await getGiftWrapVariantId(countryCode); if (v) await addToCart({ variantId: v.id, quantity: 1, countryCode }) }
    else if (wrapItem) await deleteLineItem(wrapItem.id)
  })
  const saveMessage = () => mutate(() => updateCart({ metadata: { ...(cart?.metadata ?? {}), gift_message: message.slice(0, 300) } }))

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button className="link-underline" data-testid="nav-cart-link" aria-label={`Panier, ${total} article${total > 1 ? "s" : ""}`}>
          Panier ({total})
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-noir/50" />
        <Dialog.Content aria-describedby={undefined} data-testid="nav-cart-dropdown"
          className="fixed right-0 inset-y-0 z-[81] w-full max-w-md bg-ivory flex flex-col shadow-2xl">
          <div className="flex items-center justify-between px-6 py-5 border-b hairline">
            <Dialog.Title className="font-display text-2xl">Votre panier</Dialog.Title>
            <Dialog.Close className="text-3xl leading-none px-2" aria-label="Fermer le panier">×</Dialog.Close>
          </div>

          {items.length === 0 ? (
            <div className="flex-1 grid place-items-center text-center p-10">
              <div>
                <p className="font-display text-2xl">Votre panier est vide.</p>
                <p className="text-sm text-ui-fg-muted mt-2">Laissez-vous guider par nos parfums.</p>
                <LocalizedClientLink href="/store" onClick={() => setOpen(false)} className="btn-luxe mt-8">Découvrir les parfums</LocalizedClientLink>
              </div>
            </div>
          ) : (
            <>
              <div className="px-6 pt-4 pb-3 border-b hairline" data-testid="free-shipping-bar">
                <p className="text-xs">
                  {remaining > 0
                    ? <>Plus que <strong className="font-medium">{convertToLocale({ amount: remaining, currency_code: cur })}</strong> pour la livraison offerte</>
                    : <strong className="font-medium text-gold-dark">Livraison offerte ✓</strong>}
                </p>
                <div className="h-[3px] bg-ui-border-base mt-2"><div className="h-full bg-gold transition-all duration-700" style={{ width: `${progress}%` }} /></div>
              </div>

              <ul className="flex-1 overflow-y-auto px-6 divide-y hairline">
                {items.map((item) => (
                  <li key={item.id} className="py-5 grid grid-cols-[84px_1fr] gap-4" data-testid="cart-item">
                    <div className="relative aspect-[4/5] bg-ivory-dark overflow-hidden">
                      {item.thumbnail && <Image src={item.thumbnail} alt="" fill sizes="84px" className="object-cover" />}
                    </div>
                    <div className="flex flex-col">
                      <div className="flex justify-between gap-3">
                        <LocalizedClientLink href={`/products/${item.product_handle}`} onClick={() => setOpen(false)} className="font-display text-lg leading-tight" data-testid="product-link">{item.product_title ?? item.title}</LocalizedClientLink>
                        <span className="text-sm whitespace-nowrap" data-testid="cart-item-price">{convertToLocale({ amount: item.total ?? item.unit_price * item.quantity, currency_code: cur })}</span>
                      </div>
                      <p className="text-xs text-ui-fg-muted mt-1" data-testid="cart-item-variant">{item.variant_title}</p>
                      <div className="mt-auto flex items-center justify-between pt-3">
                        <div className="flex items-center border hairline" role="group" aria-label="Quantité">
                          <button className="h-8 w-8" aria-label="Diminuer" disabled={pending || item.quantity <= 1} onClick={() => mutate(() => updateLineItem({ lineId: item.id, quantity: item.quantity - 1 }))}>−</button>
                          <span className="w-8 text-center text-sm" data-testid="cart-item-quantity" data-value={item.quantity}>{item.quantity}</span>
                          <button className="h-8 w-8" aria-label="Augmenter" disabled={pending} onClick={() => mutate(() => updateLineItem({ lineId: item.id, quantity: item.quantity + 1 }))}>+</button>
                        </div>
                        <button className="text-xs underline underline-offset-4 text-ui-fg-muted hover:text-ui-fg-base" disabled={pending} onClick={() => mutate(() => deleteLineItem(item.id))} data-testid="cart-item-remove-button">Retirer</button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="border-t hairline px-6 py-5 space-y-4 bg-ivory-dark/50">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input type="checkbox" className="mt-1 accent-[#B8975A]" checked={!!wrapItem} disabled={pending} onChange={(e) => toggleWrap(e.target.checked)} data-testid="gift-wrap-toggle" />
                  <span className="text-sm">Emballage cadeau <span className="text-ui-fg-muted">(+{BRAND.giftWrapPrice} MAD)</span><br /><span className="text-xs text-ui-fg-muted">Papier ivoire, ruban or champagne</span></span>
                </label>
                {wrapItem && (
                  <div>
                    <label htmlFor="gift-msg" className="text-xs text-ui-fg-muted">Message personnalisé (300 caractères)</label>
                    <textarea id="gift-msg" rows={2} maxLength={300} value={message} onChange={(e) => setMessage(e.target.value)} onBlur={saveMessage}
                      placeholder="Pour toi, avec toute mon affection…" className="mt-1 w-full border hairline bg-ivory p-2 text-sm outline-none focus:border-gold" data-testid="gift-message" />
                  </div>
                )}
                <div className="flex justify-between items-baseline">
                  <span className="text-xs tracking-[0.2em] uppercase">Sous-total <span className="normal-case tracking-normal text-ui-fg-muted">(TVA incluse)</span></span>
                  <span className="font-display text-2xl" data-testid="cart-subtotal" data-value={cart?.item_total}>{convertToLocale({ amount: cart?.item_total ?? 0, currency_code: cur })}</span>
                </div>
                <div className="grid gap-2">
                  <LocalizedClientLink href="/checkout?step=address" onClick={() => setOpen(false)} className="btn-luxe w-full" data-testid="checkout-button">Commander</LocalizedClientLink>
                  <LocalizedClientLink href="/cart" onClick={() => setOpen(false)} className="btn-luxe btn-luxe-outline w-full" data-testid="go-to-cart-button">Voir le panier</LocalizedClientLink>
                </div>
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
