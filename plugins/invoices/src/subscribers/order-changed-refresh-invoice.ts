import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { refreshOrderInvoice } from "../invoices/refresh-order-invoice"

type OrderChangedPayload = { id?: string; order_id?: string }

export default async function refreshInvoiceForChangedOrder({ event, container }: SubscriberArgs<OrderChangedPayload>) {
  const orderId = event.data.order_id ?? event.data.id
  if (!orderId) {
    return
  }
  await refreshOrderInvoice(container, orderId, event.name)
}

export const config: SubscriberConfig = {
  event: [
    "order.updated",
    "order.canceled",
    "order-edit.confirmed",
    "order.return_received",
    "order.claim_created",
    "order.exchange_created",
  ],
}
