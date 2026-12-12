"use client"

import { useState } from "react"

const BACKEND = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000"
const PK = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ""

export default function ReviewForm({ productId }: { productId: string }) {
  const [rating, setRating] = useState(5)
  const [state, setState] = useState<{ ok?: boolean; msg?: string; loading?: boolean }>({})
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setState({ loading: true })
    const res = await fetch(`${BACKEND}/store/reviews`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-publishable-api-key": PK },
      body: JSON.stringify({
        product_id: productId, rating, title: f.get("title") || undefined, content: f.get("content"),
        author_name: f.get("author_name"), email: f.get("email") || undefined,
      }),
    })
    const data = await res.json().catch(() => ({}))
    if (res.ok) { setState({ ok: true, msg: data.message }); (e.target as HTMLFormElement).reset() }
    else setState({ ok: false, msg: res.status === 429 ? "Trop de tentatives, réessayez plus tard." : "Vérifiez les champs (avis de 10 caractères minimum)." })
  }
  const input = "w-full border-b border-ui-border-strong bg-transparent py-2.5 text-sm outline-none focus:border-gold"
  return (
    <form onSubmit={submit} className="grid gap-5 max-w-xl" data-testid="review-form">
      <fieldset>
        <legend className="text-xs tracking-[0.2em] uppercase mb-2">Votre note</legend>
        <div className="flex gap-1" role="radiogroup" aria-label="Note">
          {[1, 2, 3, 4, 5].map((i) => (
            <button type="button" key={i} role="radio" aria-checked={rating === i} aria-label={`${i} sur 5`} onClick={() => setRating(i)}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill={i <= rating ? "#B8975A" : "none"} stroke="#B8975A" strokeWidth="1.3"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" /></svg>
            </button>
          ))}
        </div>
      </fieldset>
      <input name="author_name" required minLength={2} maxLength={80} placeholder="Votre prénom" aria-label="Votre prénom" className={input} />
      <input name="email" type="email" placeholder="Email (non publié)" aria-label="Email" className={input} />
      <input name="title" maxLength={120} placeholder="Titre de l'avis" aria-label="Titre" className={input} />
      <textarea name="content" required minLength={10} maxLength={2000} rows={4} placeholder="Votre avis sur ce parfum" aria-label="Votre avis" className={input} />
      <button className="btn-luxe w-fit" disabled={state.loading}>{state.loading ? "Envoi…" : "Publier mon avis"}</button>
      {state.msg && <p role="status" className={state.ok ? "text-gold-dark" : "text-red-700"}>{state.msg}</p>}
    </form>
  )
}
