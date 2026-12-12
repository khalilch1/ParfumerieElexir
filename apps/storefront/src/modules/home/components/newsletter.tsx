"use client"

import { useActionState } from "react"
import { subscribeNewsletter } from "@lib/data/newsletter"

export default function Newsletter() {
  const [state, action, pending] = useActionState(subscribeNewsletter, null as null | { ok: boolean; message: string })
  return (
    <form action={action} className="w-full max-w-md" data-testid="newsletter-form" noValidate>
      <label htmlFor="nl-email" className="sr-only">Adresse email</label>
      <div className="flex border-b border-ivory/40 focus-within:border-gold">
        <input id="nl-email" name="email" type="email" required placeholder="Votre adresse email" autoComplete="email"
          className="flex-1 bg-transparent py-3 text-ivory placeholder:text-ivory/50 outline-none text-sm" />
        <button disabled={pending} className="text-[11px] tracking-[0.25em] uppercase text-gold hover:text-ivory transition px-2">
          {pending ? "…" : "S'inscrire"}
        </button>
      </div>
      <p className="mt-3 text-xs text-ivory/60">En vous inscrivant, vous acceptez de recevoir nos actualités. Désinscription à tout moment.</p>
      {state && <p role="status" className={`mt-3 text-sm ${state.ok ? "text-gold-light" : "text-red-300"}`}>{state.message}</p>}
    </form>
  )
}
