import type { Logger, MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { issueOrderInvoiceWorkflow } from "../workflows/issue-order-invoice"
import { markOrderInvoiceStaleWorkflow } from "../workflows/mark-order-invoice-stale"

// Marks the invoice stale first, so a failed regeneration still shows staff that the PDF
// is out of date. Best-effort: an order change never fails on its invoice.
export async function refreshOrderInvoice(container: MedusaContainer, orderId: string, eventName: string): Promise<void> {
  const logger = container.resolve<Logger>(ContainerRegistrationKeys.LOGGER)
  try {
    await markOrderInvoiceStaleWorkflow(container).run({ input: { order_id: orderId } })
    await issueOrderInvoiceWorkflow(container).run({ input: { order_id: orderId, mode: "refresh" } })
  } catch (error) {
    logger.error(
      `[invoices:order-changed] Couldn't regenerate the invoice of order ${orderId} after ${eventName}`,
      error instanceof Error ? error : undefined
    )
  }
}
