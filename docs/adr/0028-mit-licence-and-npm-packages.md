# 0028: Waylo Commerce is MIT and its core packages are published to npm

Status: accepted
Date: 2026-12-14

## Context
- Every `@waylo-commerce/*` package was private, so nobody could build a store on Waylo Commerce without forking the monorepo. [ADR 0013](0013-core-plugins-ship-through-a-preset.md) already assumes projects install the preset from npm.
- The project licence was still open (`CONTRIBUTING.md`). The public starter repo and the analytics fork ([ADR 0027](0027-analytics-forked-from-medusa-analytics-studio.md)) are MIT, and npm needs a licence on every published package.

## Decision
- Waylo Commerce is MIT, copyright 306 Technologies. `LICENSE` is at the repo root and every published package declares `"license": "MIT"`.
- Published: `@waylo-commerce/preset`, the shared `types`, `utils`, `ui` and `admin-ui` packages, and every plugin in `plugins/`. They are one changesets fixed group, so they release on one version number.
- Not published: `apps/api`, `apps/web`, `apps/cms`, `apps/docs`, the lint and TypeScript config packages, and `ai-slots`, which only the storefront uses. `create-waylo-commerce` keeps its own version.
- `workspace:*` dependencies become exact versions when published, so the preset pins its plugins as ADR 0013 requires.
- Packages publish with npm provenance from CI only, never from a laptop. This repo stays private: versions are cut here, and the public starter (`306-Technologies/waylo-commerce-starter`, refreshed by "Publish starter") publishes them, because provenance needs a public source repo. Package `repository` fields, `npm create waylo-commerce` and public links point at the starter.

Rejected:
- Keep forking the monorepo as the only way in: every project carries the whole repo and can't upgrade by bumping one package.
- A source-available licence: it conflicts with the MIT starter and with what agencies need to ship client stores.

## Consequences
- A licence can't be withdrawn from versions already published; changing it later only affects new versions.
- The contributor sign-off (DCO or CLA) is still open.
- Breaking changes need a major version, and upgrades are bump the preset, then run migrations.
