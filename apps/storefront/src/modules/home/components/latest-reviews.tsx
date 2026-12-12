import { sdk } from "@lib/config"
import Reveal from "@modules/common/components/reveal"
import Stars from "@modules/products/components/reviews/stars"

type Review = { id: string; rating: number; title?: string; content: string; author_name: string; product_title?: string }

export default async function LatestReviews() {
  const data = await sdk.client
    .fetch<{ reviews: Review[] }>("/store/reviews", { query: { limit: 3, featured: true }, next: { revalidate: 300 } } as any)
    .catch(() => null)
  const reviews = data?.reviews ?? []
  if (!reviews.length) return null
  return (
    <section className="content-container py-24 small:py-32" aria-labelledby="avis">
      <Reveal className="text-center mb-14">
        <p className="eyebrow">Avis clients</p>
        <h2 id="avis" className="display-lg mt-3">Ils ont adopté Elixir</h2>
      </Reveal>
      <div className="grid md:grid-cols-3 gap-10">
        {reviews.map((r, i) => (
          <Reveal key={r.id} delay={i * 0.1}>
            <figure className="text-center">
              <div className="flex justify-center"><Stars value={r.rating} /></div>
              <blockquote className="font-display text-2xl font-light mt-5 leading-snug">« {r.content} »</blockquote>
              <figcaption className="mt-5 text-xs tracking-[0.2em] uppercase text-ui-fg-muted">{r.author_name}{r.product_title ? ` · ${r.product_title}` : ""}</figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
