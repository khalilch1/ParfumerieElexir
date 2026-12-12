import { AbstractNotificationProviderService } from "@medusajs/framework/utils"
import type { ProviderSendNotificationDTO, ProviderSendNotificationResultsDTO } from "@medusajs/framework/types"
import { Resend } from "resend"

type Options = { api_key?: string; from: string }

/** Envoie via Resend si RESEND_API_KEY est défini, sinon journalise l'e-mail dans la console (développement). */
export default class EmailProviderService extends AbstractNotificationProviderService {
  static identifier = "elixir-email"
  private resend?: Resend
  private from: string

  constructor(_c: unknown, options: Options) {
    super()
    this.from = options.from
    if (options.api_key) this.resend = new Resend(options.api_key)
  }

  async send(n: ProviderSendNotificationDTO): Promise<ProviderSendNotificationResultsDTO> {
    const { subject, html } = (n.data ?? {}) as { subject?: string; html?: string }
    if (!this.resend) {
      console.log(`[email:dev] À ${n.to} — ${subject}\n${(html ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 300)}…`)
      return { id: `dev-${Date.now()}` }
    }
    const { data, error } = await this.resend.emails.send({ from: this.from, to: n.to, subject: subject ?? "Elixir Parfumerie", html: html ?? "" })
    if (error) throw new Error(error.message)
    return { id: data?.id ?? "" }
  }
}
