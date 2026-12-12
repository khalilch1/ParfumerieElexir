"use client"

import { Heading, Text, clx } from "@modules/common/components/ui"

import PaymentButton from "../payment-button"
import { useSearchParams } from "next/navigation"
import { HttpTypes } from "@medusajs/types"
import { useState } from "react"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const Review = ({ cart }: { cart: HttpTypes.StoreCart }) => {
  const searchParams = useSearchParams()
  const [accepted, setAccepted] = useState(false)

  const isOpen = searchParams.get("step") === "review"

  const paidByGiftcard = !!(
    (cart as unknown as Record<string, unknown>)?.gift_cards && ((cart as unknown as Record<string, unknown>)?.gift_cards as unknown[])?.length > 0 && cart?.total === 0
  )

  const previousStepsCompleted =
    cart.shipping_address &&
    (cart.shipping_methods?.length ?? 0) > 0 &&
    (cart.payment_collection || paidByGiftcard)

  return (
    <div className="bg-ivory">
      <div className="flex flex-row items-center justify-between mb-6">
        <Heading
          level="h2"
          className={clx(
            "flex flex-row text-3xl-regular gap-x-2 items-baseline",
            {
              "opacity-50 pointer-events-none select-none": !isOpen,
            }
          )}
        >
          Récapitulatif
        </Heading>
      </div>
      {isOpen && previousStepsCompleted && (
        <>
          <div className="flex items-start gap-x-1 w-full mb-6">
            <div className="w-full">
              <label className="flex items-start gap-3 cursor-pointer text-sm leading-relaxed">
                <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} className="mt-1 accent-[#B8975A]" data-testid="accept-terms" />
                <span>
                  J&apos;ai lu et j&apos;accepte les{" "}
                  <LocalizedClientLink href="/cgv" className="underline underline-offset-4" target="_blank">conditions générales de vente</LocalizedClientLink>, la{" "}
                  <LocalizedClientLink href="/confidentialite" className="underline underline-offset-4" target="_blank">politique de confidentialité</LocalizedClientLink>{" "}
                  et je reconnais disposer d&apos;un droit de rétractation de 14 jours.
                </span>
              </label>
            </div>
          </div>
          <div className={accepted ? "" : "pointer-events-none opacity-40"} aria-disabled={!accepted}>
            <PaymentButton cart={cart} data-testid="submit-order-button" />
          </div>
        </>
      )}
    </div>
  )
}

export default Review
