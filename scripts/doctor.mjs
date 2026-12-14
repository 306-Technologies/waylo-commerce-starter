// Checks what Waylo Commerce needs to run: Node, the env files, and the services they point at.
//
//   pnpm waylo:doctor
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { unreachableService } from "./setup/checks.mjs"

const ROOT = join(import.meta.dirname, "..")

const readEnv = (path) =>
  existsSync(path)
    ? Object.fromEntries(
        readFileSync(path, "utf8")
          .split("\n")
          .map((line) => line.match(/^([A-Z_]+)=(.*)$/))
          .filter(Boolean)
          .map(([, key, value]) => [key, value.trim()])
      )
    : null

const results = []
const check = (name, problem) => results.push({ name, problem })

const [major, minor] = process.versions.node.split(".").map(Number)
check(`Node ${process.versions.node}`, major > 22 || (major === 22 && minor >= 22) ? null : "Node 22.22 or newer is needed.")

const api = readEnv(join(ROOT, "apps/api/.env"))
const web = readEnv(join(ROOT, "apps/web/.env.local"))
check("apps/api/.env", api ? null : "Missing. Run pnpm waylo:setup.")
check("apps/web/.env.local", web ? null : "Missing. Run pnpm waylo:setup.")

if (api) {
  check("Postgres", api.DATABASE_URL ? await unreachableService("Postgres", api.DATABASE_URL) : "DATABASE_URL isn't set in apps/api/.env.")
  if (api.REDIS_URL) check("Redis", await unreachableService("Redis", api.REDIS_URL))
  if (api.TYPESENSE_URL) check("Typesense", await unreachableService("Typesense", api.TYPESENSE_URL))
  check("Signing secrets", api.JWT_SECRET && api.COOKIE_SECRET ? null : "JWT_SECRET and COOKIE_SECRET need values.")
}
if (web) {
  check("Storefront key", web.NEXT_PUBLIC_WAYLO_PUBLISHABLE_KEY ? null : "NEXT_PUBLIC_WAYLO_PUBLISHABLE_KEY isn't set in apps/web/.env.local.")
}

for (const { name, problem } of results) {
  console.log(problem ? `✖ ${name}: ${problem}` : `✔ ${name}`)
}
if (results.some(({ problem }) => problem)) {
  process.exit(1)
}
