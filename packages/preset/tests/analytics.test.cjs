const assert = require("node:assert/strict")
const { test } = require("node:test")
const { analyticsModules } = require("../dist")

const byName = (modules) => Object.fromEntries(modules.map((module) => [module.resolve.split("/").pop(), module.options]))

test("reports read this tenant's own database and the SQL editor stays off by default", () => {
  const options = byName(analyticsModules({ DATABASE_URL: "postgres://tenant-a/db" }))

  assert.deepEqual(Object.keys(options).sort(), ["analytics-reader", "analytics-sql", "analytics-workspace", "sales-facts"])
  assert.deepEqual(options["analytics-reader"], { databaseUrl: undefined, separateDatabase: false })
  assert.equal(options["analytics-sql"].disabled, true)
  assert.equal(options["analytics-sql"].mainDatabaseUrl, "postgres://tenant-a/db")
  assert.equal(options["analytics-sql"].allowPrimary, false)
})

test("a tenant's replica is used for reports and SQL, and nothing else is shared", () => {
  const a = byName(analyticsModules({ DATABASE_URL: "postgres://a/db", ANALYTICS_DATABASE_URL: "postgres://a-replica/db" }))
  const b = byName(analyticsModules({ DATABASE_URL: "postgres://b/db" }))

  assert.deepEqual(a["analytics-reader"], { databaseUrl: "postgres://a-replica/db", separateDatabase: true })
  assert.equal(a["analytics-sql"].analyticsDatabaseUrl, "postgres://a-replica/db")
  assert.equal(b["analytics-reader"].databaseUrl, undefined)
  assert.equal(b["analytics-sql"].mainDatabaseUrl, "postgres://b/db")
})

test("turns SQL mode on only when asked", () => {
  const options = byName(analyticsModules({ ANALYTICS_SQL_DISABLED: "false", ANALYTICS_SQL_PASSWORD: "x".repeat(16) }))
  assert.equal(options["analytics-sql"].disabled, false)
})
