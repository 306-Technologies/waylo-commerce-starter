# Webhook schemas

The bodies the automation plugin's webhook actions POST, one JSON Schema 2020-12 file per event in its catalog (`plugins/automation/src/automation/events.ts`). Every body is `{ id, type, version, timestamp, data }` (`AutomationWebhookPayload` in the admin OpenAPI), and `data` is the record as it was when the event was handled, with exactly the catalog's fields for that event. Signing and retries are in [ADR 0018](../../adr/0018-automations-are-our-own-plugin.md).

- File `<entity>.<action>.v<N>.json`, `$id` `urn:waylo-commerce:webhook:<entity>.<action>:v<N>`, `title` the event name, a description and an example that passes. `pnpm specs:lint` enforces this.
- `webhook-schemas.unit.spec.ts` in the automation plugin builds each event's payload as it is sent and validates it against its schema. It fails when an event has no schema, a schema has no event, or the schema's `data` fields differ from the catalog's.
- Changes are additive. A removed or renamed field, or a new required field, needs a new version.
- These are outbound bodies. The internal event-bus payloads (IDs only) are in `../events/`.

## Coverage

Medusa emits no event for a single price. Price changes on a variant emit `product-variant.updated`, and price list prices emit `price-list.prices_added`, `price-list.prices_updated` and `price-list.prices_removed`, which carry the price list. Stock is `inventory-level.*`, one event per item and location. Buyers are `customer.*` and, for company members, `employee.*`. Deleted records can't be loaded, so `*.deleted` events aren't in the catalog.
