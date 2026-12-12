import { sdk } from "@lib/config"
import Stars from "./stars"
import ReviewForm from "./review-form"

type Review = { id: string; rating: number; title?: string; content: string; author_name: string; created_at: string }

export async function getReviews(productId: string) {
  return sdk.client
    .fetch<{ reviews: Review[]; average: number; total: number }>("/store/reviews", { query: { product_id: productId, limit: 20 }, next: { revalidate: 60 } } as any)
    .catch(() => ({ reviews: [] as Review[], average: 0, total: 0 }))
}

export default async function Reviews({ productId }: { productId: string }) {
  const { reviews, average, total } = await getReviews(productId)
  return (
    <section id="avis" aria-labelledby="avis-titre" className="py-16 border-t hairline">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
        <div>
          <p className="eyebrow">Avis clients</p>
          <h2 id="avis-titre" className="display-md mt-2">Ce qu&apos;en disent nos clients</h2>
        </div>
        {total > 0 && (
          <div className="flex items-center gap-3" data-testid="rating-summary">
            <Stars value={average} size={20} /><span className="text-sm">{average.toFixed(1)} / 5 · {total} avis</span>
          </div>
        )}
      </div>
      <div className="grid lg:grid-cols-2 gap-16">
        <div className="flex flex-col gap-8">
          {reviews.length === 0 && <p className="text-ui-fg-muted">Aucun avis pour le moment. Soyez le premier à donner le vôtre.</p>}
          {reviews.map((r) => (
            <article key={r.id} className="border-b hairline pb-8">
              <Stars value={r.rating} />
              {r.title && <h3 className="font-display text-xl mt-3">{r.title}</h3>}
              <p className="mt-2 text-ui-fg-subtle leading-relaxed">{r.content}</p>
              <p className="mt-3 text-xs tracking-[0.18em] uppercase text-ui-fg-muted">{r.author_name} · {new Date(r.created_at).toLocaleDateString("fr-FR", { year: "numeric", month: "long" })}</p>
            </article>
          ))}
        </div>
        <div>
          <h3 className="font-display text-2xl mb-6">Donner mon avis</h3>
          <ReviewForm productId={productId} />
        </div>
      </div>
    </section>
  )
}
