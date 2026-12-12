/** Avis de démonstration (fictifs) — à supprimer avant la mise en production. */
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { REVIEW_MODULE } from "../modules/review"
import type ReviewModuleService from "../modules/review/service"

const DEMO: [string, number, string, string, string, boolean, "approved" | "pending"][] = [
  ["nuit-de-fes", 5, "Une signature inoubliable", "Le safran et la rose sont d'une élégance rare. Tenue exceptionnelle, on me demande le nom à chaque fois.", "Salma B.", true, "approved"],
  ["nuit-de-fes", 5, "Sublime", "Un parfum de soirée parfait, sillage généreux sans jamais être lourd.", "Karim E.", false, "approved"],
  ["rose-de-damas", 4, "Rose veloutée", "Une vraie rose, pas du tout vieillotte. Le flacon est magnifique.", "Imane T.", true, "approved"],
  ["oud-royal", 5, "Noble et profond", "L'oud est travaillé avec finesse. Cadeau parfait pour mon mari.", "Youssef A.", true, "approved"],
  ["agrumes-d-essaouira", 5, "Ma fraîcheur d'été", "Léger, lumineux, il tient toute la journée malgré la chaleur.", "Nadia R.", false, "approved"],
  ["vanille-d-argan", 4, "Doux et addictif", "Gourmand sans être écœurant. Livraison rapide et emballage soigné.", "Meryem L.", false, "approved"],
  ["cedre-atlas", 3, "Joli mais discret", "Très beau cèdre, un peu discret à mon goût. Je prendrai l'EDP.", "Hamza K.", false, "pending"],
]

export default async function seedReviews({ container }: ExecArgs) {
  const svc: ReviewModuleService = container.resolve(REVIEW_MODULE)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  if ((await svc.listReviews({}, { take: 1 })).length) return logger.info("Avis déjà présents.")
  const { data } = await query.graph({ entity: "product", fields: ["id", "handle"] })
  const id = Object.fromEntries((data as any[]).map((p) => [p.handle, p.id]))
  for (const [handle, rating, title, content, author_name, featured, status] of DEMO) {
    if (id[handle]) await svc.createReviews({ product_id: id[handle], rating, title, content, author_name, featured, status })
  }
  logger.info(`${DEMO.length} avis de démonstration créés.`)
}
