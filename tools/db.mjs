// PostgreSQL embarqué pour le développement local (sans Docker).
// Usage : node tools/db.mjs   (laisser tourner dans un terminal)
import EmbeddedPostgres from "embedded-postgres"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const dataDir = path.join(root, ".pgdata")
const fresh = !fs.existsSync(path.join(dataDir, "PG_VERSION"))

const pg = new EmbeddedPostgres({
  databaseDir: dataDir,
  user: "postgres",
  password: "postgres",
  port: 5432,
  persistent: true,
  initdbFlags: ["--encoding=UTF8", "--locale=C", "--lc-messages=C"],
})

if (fresh) await pg.initialise()
await pg.start()
if (fresh) await pg.createDatabase("elixir")
console.log("PostgreSQL prêt : postgres://postgres:postgres@localhost:5432/elixir")

const stop = async () => { await pg.stop(); process.exit(0) }
process.on("SIGINT", stop)
process.on("SIGTERM", stop)
setInterval(() => {}, 1 << 30)
