"use client"

import { useEffect, useState } from "react"

const KEY = "elixir_cookie_consent"

/** Bandeau cookies RGPD : refus aussi simple que l'acceptation, rien n'est déposé avant consentement. */
export default function CookieBanner() {
  const [visible, setVisible] = useState(false)
  const [details, setDetails] = useState(false)
  const [analytics, setAnalytics] = useState(false)

  useEffect(() => {
    if (!localStorage.getItem(KEY)) setVisible(true)
  }, [])

  const save = (value: { analytics: boolean }) => {
    localStorage.setItem(KEY, JSON.stringify({ ...value, essential: true, date: new Date().toISOString() }))
    document.cookie = `${KEY}=${value.analytics ? "all" : "essential"}; path=/; max-age=15552000; SameSite=Lax`
    setVisible(false)
    window.dispatchEvent(new Event("elixir:consent"))
  }

  if (!visible) return null
  return (
    <div
      role="dialog"
      aria-label="Gestion des cookies"
      className="fixed bottom-0 inset-x-0 z-[100] bg-noir text-ivory border-t border-gold/40 p-5 sm:p-6"
      data-testid="cookie-banner"
    >
      <div className="mx-auto max-w-5xl flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl text-sm font-light leading-relaxed">
          <p className="font-display text-xl mb-1">Votre vie privée, avec élégance</p>
          <p className="text-ivory/80">
            Nous utilisons des cookies essentiels au fonctionnement de la boutique (panier, connexion). Avec votre accord,
            nous utilisons aussi des cookies de mesure d&apos;audience pour améliorer votre expérience.{" "}
            <a href="/ma/confidentialite" className="underline underline-offset-4">En savoir plus</a>.
          </p>
          {details && (
            <label className="mt-3 flex items-center gap-3">
              <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} className="accent-[#B8975A]" />
              Mesure d&apos;audience (anonymisée)
            </label>
          )}
        </div>
        <div className="flex flex-wrap gap-3">
          <button className="btn-luxe btn-luxe-light" onClick={() => save({ analytics: false })} data-testid="cookie-refuse">Refuser</button>
          {details ? (
            <button className="btn-luxe btn-luxe-light" onClick={() => save({ analytics })}>Enregistrer</button>
          ) : (
            <button className="btn-luxe btn-luxe-light" onClick={() => setDetails(true)}>Personnaliser</button>
          )}
          <button className="btn-luxe" style={{ background: "#B8975A", borderColor: "#B8975A", color: "#0E0E0E" }} onClick={() => save({ analytics: true })} data-testid="cookie-accept">Accepter</button>
        </div>
      </div>
    </div>
  )
}
