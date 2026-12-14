import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { submitBusinessApplicationWorkflow } from "../../../../../workflows"
import { retrieveStoreApplication, type StoreBusinessApplication } from "../../../../projections/business-application"

export async function POST(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse<{ business_application: StoreBusinessApplication }>
) {
  const customerId = req.auth_context.actor_id
  await submitBusinessApplicationWorkflow(req.scope).run({ input: customerId })
  res.status(200).json({ business_application: await retrieveStoreApplication(req.scope, customerId) })
}
