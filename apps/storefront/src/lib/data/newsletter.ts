"use server"

import { sdk } from "@lib/config"

export async function subscribeNewsletter(_: unknown, formData: FormData) {
  const email = String(formData.get("email") || "").trim()
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, message: "Veuillez saisir une adresse email valide." }
  try {
    await sdk.client.fetch("/store/newsletter", { method: "POST", body: { email } })
    return { ok: true, message: "Merci ! Vérifiez votre boîte mail : votre échantillon offert vous attend." }
  } catch {
    return { ok: false, message: "Une erreur est survenue, merci de réessayer." }
  }
}
