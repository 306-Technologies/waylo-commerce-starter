# plugins/data-sync: inbound bulk APIs

Owns the `dataSync` module (`source_reference`): which Waylo Commerce record each (`entity_type`, `source_system`, `source_id`) maps to, with the content hash last written. Contract: the `Data Sync` tag in `docs/specs/openapi/admin.yaml`. Design: `docs/architecture.md` (`data-sync`) and ADR 0025 for stock.

## Rules
- Every route takes `source_system` plus up to 500 items (products: 200 items and 2,000 variants in all) and returns one result per item. Items run one by one, each in its own workflow (`data-sync/run-batch.ts`), so a failure undoes only that item. Native batch workflows run all or nothing, which is why they aren't used for whole batches.
- Records are found only through `source_reference`, never by SKU, handle or name, so IDs never change. Nothing is ever deleted: variants left out of a product item stay. A record a merchant deleted is created again on the next sync, and an existing customer group with the same name isn't adopted.
- New products are drafts unless the item sets `status`. `sales_channel_ids` and `shipping_profile_id` apply on create only and are left out of the product hash.
- Products and customer groups are `unchanged` when the item's hash matches the stored one; within a changed product, only variants whose own hash changed are written. Prices and stock compare against the stored values, so a merchant's manual edit is overwritten on the next sync.
- Variants are created with an empty price set. A price write takes a lock on the price set, adds the new base prices, then soft-deletes every other base price in those currencies. Price list, rule and tier prices are never touched.
- Stock writes only `stocked_quantity`. A variant must manage inventory with exactly one inventory item.
- New option values on an existing product are refused; Medusa's update would replace option sets. The merchant adds them in the admin.
- Matching newly created variants to source IDs uses option values, which Medusa keeps unique per product.

## Full-sync export
- `GET /admin/data-sync/export/:entity` (`api/projections/export*.ts`) reads one page of keys (`id`, `updated_at`, `deleted_at`) with `withDeleted`, then loads only live rows without it, so soft-deleted variants, prices and links never leak into a live record. Deleted keys become tombstones.
- Paging is on (`updated_at`, `id`) and the cursor keeps milliseconds; rows are compared by the millisecond they fall in so a page always moves forward. Medusa writes these timestamps from JS, so ties within one millisecond order by `id` *(verify if a module ever writes `now()` itself)*.
- `updated_after` compares the root row's `updated_at` only. Variant, price, link, membership and address changes don't move it; the spec says so and a full export picks them up.
- Base prices only on products; price list prices come with their price list. Companies are read by entity name (`company`) and never by importing the company plugin.
- Reads are `restrict_reads` (`data_sync:view`) because the export includes customers.

## Access
- `data_sync:edit` limits staff users only. Secret API keys aren't limited by roles, so any secret key can write here. Give a connected system its own key and revoke it when the connection ends.

## Gotchas
- `src/admin/.gitkeep` stays: `medusa plugin:build` fails without an `src/admin` folder.

## Not built yet *(verify scope)*
- `Idempotency-Key` replay (`sync_request`), customer group price lists, reconciliation, the `data-sync.batch-completed` event and the admin page from `docs/architecture.md`.
