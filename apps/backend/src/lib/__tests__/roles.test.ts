import { describe, expect, it } from "vitest"
import { isAllowed } from "../roles"

describe("permissions par rôle", () => {
  it("le propriétaire a accès à tout", () => {
    expect(isAllowed("owner", "POST", "/admin/users")).toBe(true)
    expect(isAllowed("owner", "DELETE", "/admin/products/x")).toBe(true)
  })
  it("seul le propriétaire gère l'équipe et les clés API", () => {
    for (const r of ["manager", "order_preparer", "marketing"] as const) {
      expect(isAllowed(r, "GET", "/admin/elixir/staff")).toBe(false)
      expect(isAllowed(r, "GET", "/admin/api-keys")).toBe(false)
      expect(isAllowed(r, "POST", "/admin/invites")).toBe(false)
    }
    expect(isAllowed("manager", "GET", "/admin/users/me")).toBe(true)
  })
  it("le gestionnaire gère le catalogue mais pas les réglages sensibles", () => {
    expect(isAllowed("manager", "POST", "/admin/products")).toBe(true)
    expect(isAllowed("manager", "POST", "/admin/stores/x")).toBe(false)
    expect(isAllowed("manager", "GET", "/admin/stores")).toBe(true)
  })
  it("le préparateur traite les commandes mais ne modifie pas le catalogue", () => {
    expect(isAllowed("order_preparer", "POST", "/admin/orders/o1/fulfillments")).toBe(true)
    expect(isAllowed("order_preparer", "POST", "/admin/products")).toBe(false)
    expect(isAllowed("order_preparer", "GET", "/admin/promotions")).toBe(false)
  })
  it("le marketing gère promotions, contenu et avis mais pas les commandes", () => {
    expect(isAllowed("marketing", "POST", "/admin/promotions")).toBe(true)
    expect(isAllowed("marketing", "POST", "/admin/reviews/r1")).toBe(true)
    expect(isAllowed("marketing", "POST", "/admin/orders/o1/cancel")).toBe(false)
  })
})
