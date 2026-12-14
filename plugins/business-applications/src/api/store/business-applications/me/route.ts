import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import type { StoreUpdateBusinessApplication } from "../../../../schemas/business-applications"
import { updateBusinessApplicationWorkflow } from "../../../../workflows"
import { retrieveStoreApplication, type StoreBusinessApplication } from "../../../projections/business-application"

type ApplicationResponse = MedusaResponse<{ business_application: StoreBusinessApplication }>

export async function GET(req: AuthenticatedMedusaRequest, res: ApplicationResponse) {
  res.status(200).json({ business_application: await retrieveStoreApplication(req.scope, req.auth_context.actor_id) })
}

export async function POST(req: AuthenticatedMedusaRequest<StoreUpdateBusinessApplication>, res: ApplicationResponse) {
  const customerId = req.auth_context.actor_id
  await updateBusinessApplicationWorkflow(req.scope).run({
    input: { customer_id: customerId, changes: req.validatedBody },
  })
  res.status(200).json({ business_application: await retrieveStoreApplication(req.scope, customerId) })
}
