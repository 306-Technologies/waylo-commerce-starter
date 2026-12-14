# Upstream

Forked from [Medusa Analytics Studio](https://github.com/306-Technologies/medusa-analytics-studio) (MIT, © 306 Technologies), version `v0.2.4`, commit `97edd31`. The upstream licence is kept in `LICENSE`.

Changes from upstream:
- Package renamed to `@waylo-commerce/analytics`, on Medusa 2.22.0, with this repo's build, lint and TypeScript settings (three fixes for `strict`, an unused test helper removed).
- The sales-facts migration `Migration20261123120000` is `Migration20261123120001` here, because the access-control module already has a migration of that name and Medusa records migrations by name in one table.
- Registered by the preset (`packages/preset/src/analytics.ts`), with module options read from env.

How upstream fixes are pulled in: [ADR 0027](../../docs/adr/0027-analytics-forked-from-medusa-analytics-studio.md).
