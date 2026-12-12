// Supprime et recrée la base `elixir` (dev uniquement). Le serveur PostgreSQL doit tourner.
import pg from "pg"
const c = new pg.Client({ connectionString: "postgres://postgres:postgres@localhost:5432/postgres" })
await c.connect()
await c.query("DROP DATABASE IF EXISTS elixir WITH (FORCE)")
await c.query("CREATE DATABASE elixir ENCODING 'UTF8' TEMPLATE template0 LC_COLLATE 'C' LC_CTYPE 'C'")
await c.end()
console.log("Base elixir recréée.")
