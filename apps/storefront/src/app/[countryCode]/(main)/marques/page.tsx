import { Metadata } from "next"
import { sdk } from "@lib/config"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Reveal from "@modules/common/components/reveal"

export const revalidate = 60
export const metadata: Metadata = { title: "Nos marques", description: "Les maisons et ateliers de parfumerie réunis par Elixir Parfumerie." }

export default async function Brands() {
  const { brands } = await sdk.client.fetch<{ brands: { id: string; name: string; count: number; handle: string }[] }>("/store/brands", { next: { revalidate: 60 } } as any).catch(() => ({ brands: [] }))
  return (
    <div className="content-container py-16 small:py-24">
      <p className="eyebrow">Les maisons</p>
      <h1 className="display-lg mt-3 mb-12">Nos marques</h1>
      <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-ui-border-base border hairline">
        {brands.map((b, i) => (
          <li key={b.id} className="bg-ivory">
            <Reveal delay={i * 0.05}>
              <LocalizedClientLink href={`/marques/${b.handle}`} className="group flex flex-col justify-between h-56 p-8 hover:bg-ivory-dark transition">
                <span className="font-display text-3xl group-hover:text-gold-dark transition">{b.name}</span>
                <span className="text-xs tracking-[0.2em] uppercase text-ui-fg-muted">{b.count} création{b.count > 1 ? "s" : ""} →</span>
              </LocalizedClientLink>
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  )
}
