import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import type { AdminDocumentRequirementFields } from "../../../../schemas/document-requirements"
import { deleteDocumentRequirementWorkflow, updateDocumentRequirementWorkflow } from "../../../../workflows"
import { type DocumentRequirement, retrieveDocumentRequirement } from "../../../projections/document-region"

export async function POST(
  req: AuthenticatedMedusaRequest<AdminDocumentRequirementFields>,
  res: MedusaResponse<{ document_requirement: DocumentRequirement }>
) {
  await updateDocumentRequirementWorkflow(req.scope).run({ input: { ...req.validatedBody, id: req.params.id } })
  res.status(200).json({ document_requirement: await retrieveDocumentRequirement(req.scope, req.params.id) })
}

export async function DELETE(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse<{ id: string; object: "document_requirement"; deleted: boolean }>
) {
  await deleteDocumentRequirementWorkflow(req.scope).run({ input: req.params.id })
  res.status(200).json({ id: req.params.id, object: "document_requirement", deleted: true })
}
