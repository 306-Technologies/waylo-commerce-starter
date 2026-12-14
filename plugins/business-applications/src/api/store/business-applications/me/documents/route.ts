import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import type { StoreUploadApplicationDocument } from "../../../../../schemas/business-applications"
import { uploadApplicationDocumentWorkflow } from "../../../../../workflows"
import { retrieveStoreApplication, type StoreBusinessApplication } from "../../../../projections/business-application"

export async function POST(
  req: AuthenticatedMedusaRequest<StoreUploadApplicationDocument>,
  res: MedusaResponse<{ business_application: StoreBusinessApplication }>
) {
  if (!req.file) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "Attach the document as the file field")
  }
  const customerId = req.auth_context.actor_id
  await uploadApplicationDocumentWorkflow(req.scope).run({
    input: {
      customer_id: customerId,
      upload: {
        ...req.validatedBody,
        file_name: req.file.originalname,
        mime_type: req.file.mimetype,
        size: req.file.size,
        content_base64: req.file.buffer.toString("base64"),
      },
    },
  })
  res.status(201).json({ business_application: await retrieveStoreApplication(req.scope, customerId) })
}
