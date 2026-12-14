import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { deleteApplicationDocumentWorkflow } from "../../../../../../workflows"
import { retrieveStoreApplication, type StoreBusinessApplication } from "../../../../../projections/business-application"

export async function DELETE(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse<{ business_application: StoreBusinessApplication }>
) {
  const customerId = req.auth_context.actor_id
  await deleteApplicationDocumentWorkflow(req.scope).run({
    input: { customer_id: customerId, document_id: req.params.id },
  })
  res.status(200).json({ business_application: await retrieveStoreApplication(req.scope, customerId) })
}
