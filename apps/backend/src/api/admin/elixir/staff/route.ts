import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { ROLES, clearRoleCache, resolveRole } from "../../../../lib/roles"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "user", fields: ["id", "email", "first_name", "last_name", "metadata", "created_at"] })
  const users = await Promise.all((data as any[]).map(async (u) => ({
    id: u.id, email: u.email, first_name: u.first_name, last_name: u.last_name, role: await resolveRole(req.scope, u.id),
  })))
  res.json({ users })
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const { id, role } = req.body as { id: string; role: string }
  if (!ROLES.includes(role as any)) return res.status(400).json({ message: "Rôle invalide" })
  const userModule = req.scope.resolve(Modules.USER)
  const [u] = await userModule.listUsers({ id })
  if (!u) return res.status(404).json({ message: "Utilisateur introuvable" })
  // Garde-fou : on ne peut pas retirer le dernier propriétaire.
  if (role !== "owner" && (await resolveRole(req.scope, id)) === "owner") {
    const all = await userModule.listUsers({})
    const owners = (await Promise.all(all.map((x) => resolveRole(req.scope, x.id)))).filter((r) => r === "owner").length
    if (owners <= 1) return res.status(400).json({ message: "Il doit rester au moins un propriétaire." })
  }
  await userModule.updateUsers({ id, metadata: { ...(u.metadata ?? {}), role } })
  clearRoleCache()
  res.json({ id, role })
}
