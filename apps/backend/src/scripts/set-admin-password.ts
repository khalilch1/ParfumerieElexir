import { ExecArgs } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"

// Usage : ADMIN_EMAIL=… ADMIN_PASSWORD=… npx medusa exec ./src/scripts/set-admin-password.ts
export default async function ({ container }: ExecArgs) {
  const email = process.env.ADMIN_EMAIL!, password = process.env.ADMIN_PASSWORD!
  if (!email || !password) throw new Error("ADMIN_EMAIL et ADMIN_PASSWORD requis")
  const auth = container.resolve(Modules.AUTH)
  const r = await auth.updateProvider("emailpass", { entity_id: email, password })
  console.log(r.success ? "Mot de passe mis à jour" : `Échec : ${r.error}`)
}
