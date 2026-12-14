import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import type { AdminDocumentRequirementFields } from "../../../../../schemas/document-requirements"
import { createDocumentRequirementWorkflow } from "../../../../../workflows"
import { type DocumentRequirement, retrieveDocumentRequirement } from "../../../../projections/document-region"

export async function POST(
  req: AuthenticatedMedusaRequest<AdminDocumentRequirementFields>,
  res: MedusaResponse<{ document_requirement: DocumentRequirement }>
) {
  const { result } = await createDocumentRequirementWorkflow(req.scope).run({
    input: { ...req.validatedBody, document_region_id: req.params.id },
  })
  res.status(201).json({ document_requirement: await retrieveDocumentRequirement(req.scope, result.id) })
}
