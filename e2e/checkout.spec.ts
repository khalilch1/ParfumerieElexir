import { expect, test } from "@playwright/test"

// Prérequis : base + backend + boutique lancés et seed exécuté (voir README).
test("parcours complet : produit → panier → commande (paiement à la livraison)", async ({ page }) => {
  await page.goto("/ma/store")
  await expect(page.getByRole("heading", { name: "Tous les parfums" })).toBeVisible()

  await page.goto("/ma/products/nuit-de-fes")
  await expect(page.locator("h1")).toBeVisible()
  await page.getByRole("button", { name: "Refuser" }).click().catch(() => {})
  // une version doit être choisie : première valeur de chaque option
  const pills = page.locator("button[aria-pressed]")
  const n = await pills.count()
  for (let i = 0; i < n; i++) if ((await pills.nth(i).getAttribute("aria-pressed")) === "false" && i < 1 + (n > 3 ? 3 : 0)) await pills.nth(i).click()
  const add = page.getByTestId("add-product-button")
  if (await add.isDisabled()) {
    for (let i = 0; i < n; i++) { await pills.nth(i).click(); if (await add.isEnabled()) break }
  }
  await add.click()
  await expect(add).toContainText(/Ajouté/)

  await page.goto("/ma/checkout?step=address")
  await page.getByLabel("Prénom").fill("Test")
  await page.getByLabel(/^Nom\s*\*?$/).fill("Playwright")
  await page.getByLabel(/^Adresse\s*\*?$/).fill("1 rue des Tests")
  await page.getByLabel("Code postal").fill("20000")
  await page.getByLabel("Ville").fill("Casablanca")
  await page.getByLabel("Email").fill("e2e@example.com")
  await page.getByRole("button", { name: /continuer vers la livraison/i }).click()

  await page.getByText("Amana — Standard").click()
  await page.getByRole("button", { name: /continuer vers le paiement/i }).click()
  await page.getByText("Paiement à la livraison").click()
  await page.getByRole("button", { name: /continuer vers le récapitulatif/i }).click()

  const cgv = page.getByTestId("accept-terms")
  await cgv.check()
  await page.getByTestId("submit-order-button").click()
  await expect(page).toHaveURL(/order\/.+\/confirmed/)
  await expect(page.getByText("Merci !")).toBeVisible()
})

test("les pages légales et le cookie banner sont présents", async ({ page }) => {
  await page.goto("/ma")
  await expect(page.getByRole("button", { name: /refuser|tout refuser/i }).first()).toBeVisible()
  const res = await page.goto("/ma/cgv")
  expect(res?.status()).toBe(200)
})
