import type { MedusaNextFunction, MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

export const ROLES = ["owner", "manager", "order_preparer", "marketing"] as const
export type Role = (typeof ROLES)[number]

const NEVER = [/^\/admin\/users(\/(?!me$)|$)/, /^\/admin\/invites/, /^\/admin\/api-keys/, /^\/admin\/elixir\/staff/]
const MANAGER_DENY = [/^\/admin\/stores/, /^\/admin\/payment-collections/, /^\/admin\/regions/, /^\/admin\/tax-/]
const PREPARER_WRITE = [/^\/admin\/orders\//, /^\/admin\/fulfillments/, /^\/admin\/inventory-items/, /^\/admin\/reservations/, /^\/admin\/returns/, /^\/admin\/uploads/]
const MARKETING_WRITE = [
  /^\/admin\/products/, /^\/admin\/product-/, /^\/admin\/collections/, /^\/admin\/promotions/, /^\/admin\/campaigns/,
  /^\/admin\/price-lists/, /^\/admin\/customer-groups/, /^\/admin\/uploads/, /^\/admin\/cms/, /^\/admin\/reviews/, /^\/admin\/newsletter/,
]
const READ_BLOCK_PREPARER = [/^\/admin\/promotions/, /^\/admin\/campaigns/, /^\/admin\/price-lists/]

const any = (rules: RegExp[], p: string) => rules.some((r) => r.test(p))

/** Autorisation d'une requête d'administration selon le rôle. */
export function isAllowed(role: Role, method: string, path: string): boolean {
  if (role === "owner") return true
  if (any(NEVER, path)) return false
  const write = !["GET", "HEAD", "OPTIONS"].includes(method)
  switch (role) {
    case "manager":
      return !any(MANAGER_DENY, path) || !write
    case "order_preparer":
      return write ? any(PREPARER_WRITE, path) : !any(READ_BLOCK_PREPARER, path)
    case "marketing":
      return write ? any(MARKETING_WRITE, path) : !/^\/admin\/payments/.test(path)
  }
  return false
}

const cache = new Map<string, { role: Role; until: number }>()
let ownerId: { id: string; until: number } | null = null

export async function resolveRole(scope: MedusaRequest["scope"], userId: string): Promise<Role> {
  const hit = cache.get(userId)
  if (hit && hit.until > Date.now()) return hit.role
  const query = scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "user", fields: ["id", "metadata", "created_at"], filters: { id: userId } })
  const user: any = data[0]
  let role: Role | undefined = ROLES.includes(user?.metadata?.role) ? user.metadata.role : undefined
  if (!role) {
    // Sans rôle explicite : le plus ancien compte est propriétaire, les autres ont le minimum de droits.
    if (!ownerId || ownerId.until < Date.now()) {
      const { data: all } = await query.graph({ entity: "user", fields: ["id", "created_at"] })
      const oldest = (all as any[]).sort((a, b) => +new Date(a.created_at) - +new Date(b.created_at))[0]
      ownerId = { id: oldest?.id, until: Date.now() + 30_000 }
    }
    role = ownerId.id === userId ? "owner" : "order_preparer"
  }
  cache.set(userId, { role, until: Date.now() + 15_000 })
  return role
}

export const clearRoleCache = () => cache.clear()

export async function roleGuard(req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) {
  const actor = (req as any).auth_context?.actor_id as string | undefined
  const actorType = (req as any).auth_context?.actor_type as string | undefined
  if (!actor || actorType !== "user") return next() // clés API et non-authentifiés : gérés par l'authentification Medusa
  try {
    const role = await resolveRole(req.scope, actor)
    const path = (req.originalUrl ?? req.url).split("?")[0].replace(/\/+$/, "") || "/"
    if (!isAllowed(role, req.method, path)) {
      return res.status(403).json({ type: "not_allowed", message: "Votre rôle ne permet pas cette action." })
    }
  } catch {
    return res.status(500).json({ message: "Erreur de vérification des permissions." })
  }
  next()
}
