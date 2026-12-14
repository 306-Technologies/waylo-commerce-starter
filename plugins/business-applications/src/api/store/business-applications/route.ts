import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import type { StoreCreateBusinessApplication } from "../../../schemas/business-applications"
import { createBusinessApplicationWorkflow } from "../../../workflows"
import { retrieveStoreApplication, type StoreBusinessApplication } from "../../projections/business-application"

export async function POST(
  req: AuthenticatedMedusaRequest<StoreCreateBusinessApplication>,
  res: MedusaResponse<{ business_application: StoreBusinessApplication }>
) {
  const customerId = req.auth_context.actor_id
  await createBusinessApplicationWorkflow(req.scope).run({
    input: { ...req.validatedBody, customer_id: customerId, auth_identity_id: req.auth_context.auth_identity_id ?? "" },
  })
  res.status(201).json({ business_application: await retrieveStoreApplication(req.scope, customerId) })
}
