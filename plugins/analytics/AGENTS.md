# plugins/analytics: reports, dashboard, live view, SQL editor

A fork of Medusa Analytics Studio (`UPSTREAM.md`, [ADR 0027](../../docs/adr/0027-analytics-forked-from-medusa-analytics-studio.md)). Modules: `sales-facts` (pre-computed order, line and daily facts, filled by jobs and order/payment subscribers), `analytics-reader` (reports on its own read-only pool), `analytics-workspace` (saved reports and dashboards per user), `analytics-sql` (the optional SQL editor).

## Rules
- Reports read facts, never raw orders, on the reader's pool: every connection is `default_transaction_read_only`, every query a read-only transaction with a statement timeout. Keep it that way.
- One tenant, one database (ADR 0009): the reader uses `ANALYTICS_DATABASE_URL` (a replica of this tenant's database) or the app's own connection. Nothing points it at another tenant.
- SQL mode is off unless `ANALYTICS_SQL_DISABLED=false` and `ANALYTICS_SQL_PASSWORD` are set. It runs as the `reporting_reader` role on the listed views only, and on the primary only with `ANALYTICS_SQL_ALLOW_PRIMARY=true`.
- Access areas: `analytics` (pages and `/admin/analytics*`, reads restricted) and `analytics_sql` (the editor). Both in `plugins/access-control/src/access/areas.ts`.
- Reports are in the store's default currency; orders in other currencies need exchange rates (`sync-fx-rates` job) before they count.

## Gotchas
- Migration names are global in Medusa. Check a new migration's name isn't used by another module (see `UPSTREAM.md`).
- The admin still uses its own components, not `@waylo-commerce/admin-ui`, and the code follows upstream's layout rather than `docs/conventions/`. Bring files in line when you change them; keep diffs against upstream small otherwise, so fixes can be pulled in.
- `scripts/link-admin-css.mjs` runs after `plugin:build`: the build writes `index.css` but nothing imports it.
