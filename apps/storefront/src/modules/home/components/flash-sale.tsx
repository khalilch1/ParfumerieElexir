import { sdk } from "@lib/config"
import Countdown from "./countdown"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export default async function FlashSale() {
  const data = await sdk.client
    .fetch<{ flash: null | { name: string; description?: string; ends_at: string; collection_handle: string; percent: number } }>(
      "/store/flash-sale", { next: { revalidate: 30 } } as any)
    .catch(() => null)
  const f = data?.flash
  if (!f) return null
  return (
    <section className="bg-ivory-dark border-b hairline" aria-label="Vente flash">
      <div className="content-container py-6 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
        <div>
          <p className="eyebrow">Vente flash · −{f.percent} %</p>
          <p className="font-display text-2xl mt-1">{f.description || f.name}</p>
        </div>
        <Countdown endsAt={f.ends_at} />
        <LocalizedClientLink href={`/collections/${f.collection_handle}`} className="btn-luxe">J&apos;en profite</LocalizedClientLink>
      </div>
    </section>
  )
}
