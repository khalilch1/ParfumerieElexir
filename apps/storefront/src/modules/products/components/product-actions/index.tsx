"use client"

import { addToCart } from "@lib/data/cart"
import { useIntersection } from "@lib/hooks/use-in-view"
import { notifyCartUpdated } from "@lib/util/cart-events"
import { isVariantInStock } from "@lib/util/inventory"
import { getPricesForVariant, getProductPrice } from "@lib/util/get-product-price"
import { BRAND } from "@lib/brand"
import { HttpTypes } from "@medusajs/types"
import { isEqual } from "lodash"
import { useParams } from "next/navigation"
import { FormEvent, useEffect, useMemo, useRef, useState } from "react"

type Props = { product: HttpTypes.StoreProduct; region: HttpTypes.StoreRegion; disabled?: boolean }

const optionsAsKeymap = (o: HttpTypes.StoreProductVariant["options"]) =>
  o?.reduce((acc: Record<string, string>, v) => { if (v.option_id) acc[v.option_id] = v.value; return acc }, {})

const BACKEND = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000"
const PK = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ""

export default function ProductActions({ product, region, disabled }: Props) {
  const countryCode = useParams().countryCode as string
  const [variants, setVariants] = useState(product.variants ?? [])
  const first = variants.find(isVariantInStock) ?? variants[0]
  const [options, setOptions] = useState<Record<string, string | undefined>>(() => optionsAsKeymap(first?.options ?? null) ?? {})
  const [adding, setAdding] = useState(false)
  const [added, setAdded] = useState(false)
  const anchor = useRef<HTMLDivElement>(null)
  const inView = useIntersection(anchor, "0px")

  // Stock en temps réel : on rafraîchit les quantités toutes les 30 s.
  useEffect(() => {
    let alive = true
    const load = async () => {
      try {
        const r = await fetch(`${BACKEND}/store/products?id=${product.id}&region_id=${region.id}&fields=id,*variants.inventory_quantity`, { headers: { "x-publishable-api-key": PK }, cache: "no-store" })
        const d = await r.json()
        const fresh = d.products?.[0]?.variants as HttpTypes.StoreProductVariant[] | undefined
        if (alive && fresh) setVariants((cur) => cur.map((v) => ({ ...v, inventory_quantity: fresh.find((f) => f.id === v.id)?.inventory_quantity ?? v.inventory_quantity })))
      } catch {}
    }
    load()
    const t = setInterval(load, 30000)
    return () => { alive = false; clearInterval(t) }
  }, [product.id, region.id])

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("v_id")
    const v = variants.find((x) => x.id === id)
    if (v) setOptions(optionsAsKeymap(v.options) ?? {})
  }, []) // eslint-disable-line

  const selected = useMemo(() => variants.find((v) => isEqual(optionsAsKeymap(v.options), options)), [variants, options])
  const inStock = isVariantInStock(selected)
  const qty = selected?.manage_inventory && !selected.allow_backorder ? selected.inventory_quantity ?? 0 : null
  const price = selected ? getPricesForVariant(selected as any) : getProductPrice({ product }).cheapestPrice

  // Une option est proposée si au moins une variante la combine avec les autres choix en cours.
  const available = (optionId: string, value: string) =>
    variants.some((v) => {
      const m = optionsAsKeymap(v.options) ?? {}
      return m[optionId] === value && Object.entries(options).every(([k, val]) => k === optionId || m[k] === val)
    })

  const choose = (optionId: string, value: string) => {
    setOptions((prev) => {
      const next = { ...prev, [optionId]: value }
      if (!variants.some((v) => isEqual(optionsAsKeymap(v.options), next))) {
        const match = variants.find((v) => optionsAsKeymap(v.options)?.[optionId] === value)
        return match ? optionsAsKeymap(match.options) ?? next : next
      }
      return next
    })
    setAdded(false)
  }

  const submit = async (e?: FormEvent) => {
    e?.preventDefault()
    if (!selected?.id) return
    setAdding(true)
    await addToCart({ variantId: selected.id, quantity: 1, countryCode })
    notifyCartUpdated()
    setAdding(false)
    setAdded(true)
  }

  const showOptions = variants.length > 1
  const canBuy = !!selected && inStock && !disabled && !adding

  return (
    <>
      <form onSubmit={submit} method="post" action={`/${countryCode}/cart/add`} data-testid="product-actions">
        <input type="hidden" name="product_id" value={product.id} />
        <input type="hidden" name="variant_id" value={selected?.id ?? ""} />
        <input type="hidden" name="quantity" value="1" />

        {showOptions && (product.options ?? []).map((option) => (
          <fieldset key={option.id} className="mb-6" data-testid="product-options">
            <legend className="text-[11px] tracking-[0.22em] uppercase mb-3">{option.title}</legend>
            <div className="flex flex-wrap gap-2">
              {(option.values ?? []).map((v) => {
                const on = options[option.id] === v.value
                const ok = available(option.id, v.value)
                return (
                  <button key={v.id} type="button" onClick={() => choose(option.id, v.value)} aria-pressed={on} disabled={!!disabled || adding}
                    data-testid="option-button"
                    className={`min-w-[4.5rem] px-5 py-3 text-sm border transition ${on ? "bg-noir text-ivory border-noir" : "border-ui-border-strong hover:border-noir"} ${!ok && !on ? "opacity-45" : ""}`}>
                    {v.value}
                  </button>
                )
              })}
            </div>
          </fieldset>
        ))}

        <div className="flex items-baseline gap-3 my-6" data-testid="product-price" aria-live="polite">
          {price ? (
            <>
              {price.price_type === "sale" && <span className="line-through text-ui-fg-muted" data-testid="original-price">{price.original_price}</span>}
              <span className={`font-display text-4xl ${price.price_type === "sale" ? "text-gold-dark" : ""}`} data-testid="price">{price.calculated_price}</span>
              {price.price_type === "sale" && <span className="text-xs bg-noir text-ivory px-2 py-1 tracking-widest">−{price.percentage_diff} %</span>}
            </>
          ) : <span className="text-ui-fg-muted">Prix indisponible</span>}
          <span className="text-xs text-ui-fg-muted">TVA incluse</span>
        </div>

        <p className="text-sm mb-5 flex items-center gap-2" data-testid="product-availability" aria-live="polite">
          <span className={`inline-block h-2 w-2 rounded-full ${!selected ? "bg-ui-fg-disabled" : inStock ? (qty !== null && qty <= 5 ? "bg-gold" : "bg-emerald-600") : "bg-red-600"}`} />
          {!selected ? "Choisissez une version" : !inStock ? "Rupture de stock" : qty !== null && qty <= 5 ? `Plus que ${qty} en stock` : "En stock — expédié sous 24 h"}
        </p>

        <div ref={anchor}>
          <button type="submit" disabled={!canBuy} className="btn-luxe w-full py-5" data-testid="add-product-button">
            {adding ? "Ajout…" : !selected ? "Choisir une version" : !inStock ? "Indisponible" : added ? "Ajouté au panier ✓" : "Ajouter au panier"}
          </button>
        </div>
        <ul className="mt-5 text-xs text-ui-fg-muted space-y-1.5">
          <li>✦ Livraison offerte dès {BRAND.freeShippingThreshold.toLocaleString("fr-FR")} MAD</li>
          <li>✦ Un échantillon offert avec chaque commande</li>
          <li>✦ Emballage cadeau et message personnalisé disponibles au panier</li>
          <li>✦ Retours sous 14 jours</li>
        </ul>
      </form>

      {/* Barre d'achat mobile */}
      {!inView && (
        <div className="fixed bottom-0 inset-x-0 z-40 bg-ivory border-t hairline p-3 flex items-center gap-4 small:hidden">
          <div className="flex-1 min-w-0"><p className="truncate font-display text-lg">{product.title}</p><p className="text-sm">{price?.calculated_price}</p></div>
          <button onClick={() => submit()} disabled={!canBuy} className="btn-luxe !px-6 !py-3">{adding ? "…" : "Ajouter"}</button>
        </div>
      )}
    </>
  )
}
