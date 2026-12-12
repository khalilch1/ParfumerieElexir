/** Force la réindexation de la recherche (re-sauvegarde chaque produit). */
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { updateProductsWorkflow } from "@medusajs/medusa/core-flows"

export default async function reindex({ container }: ExecArgs) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const { data } = await query.graph({ entity: "product", fields: ["id", "metadata"] })
  for (const p of data as any[]) {
    await updateProductsWorkflow(container).run({ input: { selector: { id: p.id }, update: { metadata: { ...(p.metadata ?? {}), _indexed: String(Date.now()) } } } })
  }
  await new Promise((r) => setTimeout(r, 3000))
  logger.info(`${data.length} produits réindexés.`)
}
