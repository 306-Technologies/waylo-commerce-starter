import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { SIGNATURE_MIME_TYPES } from "../../../../../business-applications/uploads"
import type { StoreSignBusinessApplication } from "../../../../../schemas/business-applications"
import { signBusinessApplicationWorkflow } from "../../../../../workflows"
import { retrieveStoreApplication, type StoreBusinessApplication } from "../../../../projections/business-application"

export async function POST(
  req: AuthenticatedMedusaRequest<StoreSignBusinessApplication>,
  res: MedusaResponse<{ business_application: StoreBusinessApplication }>
) {
  if (!req.file || !SIGNATURE_MIME_TYPES.includes(req.file.mimetype)) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "Attach the signature as a PNG in the file field")
  }
  const customerId = req.auth_context.actor_id
  await signBusinessApplicationWorkflow(req.scope).run({
    input: {
      customer_id: customerId,
      signer_name: req.validatedBody.signer_name,
      signed_ip: req.ip ?? null,
      content_base64: req.file.buffer.toString("base64"),
    },
  })
  res.status(200).json({ business_application: await retrieveStoreApplication(req.scope, customerId) })
}
