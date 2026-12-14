import assert from "node:assert/strict"
import { createServer } from "node:net"
import { test } from "node:test"
import { hostPort, reachable, unreachableService } from "./checks.mjs"

test("reads the host and port, with the scheme's default port", () => {
  assert.deepEqual(hostPort("postgres://u:p@db.example:6543/shop"), { host: "db.example", port: 6543 })
  assert.deepEqual(hostPort("postgres://localhost/shop"), { host: "localhost", port: 5432 })
  assert.deepEqual(hostPort("rediss://cache.example"), { host: "cache.example", port: 6379 })
  assert.deepEqual(hostPort("http://[::1]:8108"), { host: "::1", port: 8108 })
  assert.equal(hostPort("not a url"), null)
  assert.equal(hostPort("ftp://files.example"), null)
})

test("reports a service that isn't listening and accepts one that is", async () => {
  const server = createServer().listen(0)
  await new Promise((resolve) => server.once("listening", resolve))
  const { port } = server.address()
  assert.equal(await reachable({ host: "127.0.0.1", port }), true)
  server.close()
  await new Promise((resolve) => server.once("close", resolve))
  assert.equal(await reachable({ host: "127.0.0.1", port }, 500), false)
  assert.match(await unreachableService("Postgres", `postgres://127.0.0.1:${port}/db`), /Can't reach Postgres at 127\.0\.0\.1:\d+/)
  assert.match(await unreachableService("Redis", "nope"), /isn't a valid URL/)
})
