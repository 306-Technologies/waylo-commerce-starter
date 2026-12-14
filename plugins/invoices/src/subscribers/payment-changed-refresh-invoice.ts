import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { refreshOrderInvoice } from "../invoices/refresh-order-invoice"

type PaymentRow = {
  payment_collection?: { order?: { id: string } | null } | null
}

// The invoice prints the amount paid, so a capture or refund changes it.
export default async function refreshInvoiceForPayment({ event, container }: SubscriberArgs<{ id: string }>) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "payment",
    fields: ["id", "payment_collection.order.id"],
    filters: { id: event.data.id },
  })
  const [payment]: (PaymentRow | undefined)[] = data
  const orderId = payment?.payment_collection?.order?.id
  if (!orderId) {
    return
  }
  await refreshOrderInvoice(container, orderId, event.name)
}

export const config: SubscriberConfig = {
  event: ["payment.captured", "payment.refunded"],
}
