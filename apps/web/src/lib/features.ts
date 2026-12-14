// B2B features imported from the Medusa B2B Starter whose backend Waylo
// Commerce doesn't have yet. Their code stays in the storefront, type-checked,
// and switches on here when the plugin behind it ships. Turning one on before
// its backend exists breaks the pages that use it.
//
// - quotes: the `quote` plugin (request, accept, reject, messages)
// - approvals: the `approval` plugin. Screens read GET /store/carts/:id/b2b-status
//   and never decide a rule themselves (ADR 0008).
// - spendingLimits: company spending limits (ADR 0004), read from
//   `/store/companies/me/spending`. Checkout enforces them on the server.
// - bulkAdd: `POST /store/carts/:id/line-items/bulk` from the `quick-order`
//   plugin. Off, the variants table adds items one at a time instead.
// - quickOrder: SKU entry, CSV upload and reorder, from the `quick-order` plugin.
// - savedCarts: named and shared carts, from the `saved-carts` plugin.
// - productLists: named and shared product lists, from the `product-lists` plugin.
// - scheduledOrders: carts ordered later, once or on repeat, from the `scheduled-orders` plugin.
// - invites: company employee invites by email, from the `company` plugin.
// - businessApplications: apply for a business account with documents, from the `business-applications` plugin.
// - freeShipping: the free-shipping progress route (not planned for Phase 1).
export const FEATURES = {
  quotes: true,
  approvals: true,
  spendingLimits: true,
  bulkAdd: true,
  quickOrder: true,
  savedCarts: true,
  productLists: true,
  scheduledOrders: true,
  freeShipping: false,
  invites: true,
  businessApplications: true,
} as const
