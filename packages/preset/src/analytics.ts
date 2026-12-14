import path from "node:path"

import type { ModuleRegistration, RuntimeEnv } from "./runtime"

// Views the SQL editor's read-only role may read.
const REPORTING_VIEWS = ["sales_daily", "analytics_reports_daily"]

const moduleOf = (name: string) =>
  path.join(path.dirname(require.resolve("@waylo-commerce/analytics/package.json")), ".medusa/server/src/modules", name)

// The analytics modules each take their own options, so they're registered as modules rather than through the plugin
// entry. Reports read this tenant's database (ANALYTICS_DATABASE_URL, a replica of it, else DATABASE_URL) on the
// reader's own read-only pool (ADR 0009). The SQL editor stays off unless ANALYTICS_SQL_DISABLED is "false".
export function analyticsModules(env: RuntimeEnv): ModuleRegistration[] {
  const replica = env.ANALYTICS_DATABASE_URL || undefined
  return [
    { resolve: moduleOf("analytics-workspace"), options: { readOnly: false } },
    { resolve: moduleOf("sales-facts"), options: { jobsEnabled: env.ANALYTICS_JOBS !== "false" } },
    { resolve: moduleOf("analytics-reader"), options: { databaseUrl: replica, separateDatabase: Boolean(replica) } },
    {
      resolve: moduleOf("analytics-sql"),
      options: {
        disabled: env.ANALYTICS_SQL_DISABLED !== "false",
        password: env.ANALYTICS_SQL_PASSWORD,
        analyticsDatabaseUrl: replica,
        allowPrimary: env.ANALYTICS_SQL_ALLOW_PRIMARY === "true",
        mainDatabaseUrl: env.DATABASE_URL,
        reportingViews: REPORTING_VIEWS,
        ssl: env.ANALYTICS_SQL_SSL !== "false",
      },
    },
  ]
}
