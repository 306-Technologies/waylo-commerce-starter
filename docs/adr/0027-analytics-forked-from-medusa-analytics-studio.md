# 0027: Analytics is a fork of Medusa Analytics Studio, kept in this repo

Status: proposed
Date: 2026-12-12

## Context
- Waylo Commerce needs sales reports, a dashboard, a live view and an optional read-only SQL editor in the admin.
- 306 Technologies publishes Medusa Analytics Studio (MIT) with all four, built on pre-computed sales facts and a read-only connection pool so reports never slow down checkout.
- Every core plugin ships through the preset ([ADR 0013](0013-core-plugins-ship-through-a-preset.md)), follows access control ([ADR 0015](0015-admin-access-control.md)) and reads only its own tenant's database ([ADR 0009](0009-one-tenant-one-database.md)).

## Decision
- Copy the plugin's source into `plugins/analytics` as `@waylo-commerce/analytics`, rather than depend on the npm package. The fork point, licence and our changes are in `plugins/analytics/UPSTREAM.md`.
- The preset registers the plugin and its four modules, with options from env (`packages/preset/src/analytics.ts`): reports on `ANALYTICS_DATABASE_URL` (a replica of the tenant's database) or the app's own connection; SQL mode off unless turned on.
- Access areas `analytics` and `analytics_sql`, both with reads restricted.
- Pulling upstream fixes: diff upstream between the recorded commit and the new one, apply the diff to `plugins/analytics` (paths match, since the layout is upstream's), keep our recorded changes, run the plugin's unit tests and `admin-analytics.spec.ts`, then update the commit in `UPSTREAM.md`. Fixes made here that apply upstream are offered there too.

Rejected:
- Depending on the npm package: its Medusa version, access control and preset registration would trail ours, and fixes would wait for an upstream release.
- Rewriting it to our conventions at once: a large diff from upstream makes pulling fixes in hard. Files move to `docs/conventions/` and `@waylo-commerce/admin-ui` as they are changed.

## Consequences
- Two copies evolve; the fork drifts unless fixes are pulled in regularly.
- The plugin doesn't yet follow every convention (its admin components, its folder layout).
- Migration names are global in Medusa, so a pulled-in migration must be checked for a clash, as `Migration20261123120000` was.
