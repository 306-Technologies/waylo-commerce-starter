import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { deleteDocumentRegionWorkflow } from "../../../../workflows"
import { type DocumentRegion, retrieveDocumentRegion } from "../../../projections/document-region"

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse<{ document_region: DocumentRegion }>) {
  res.status(200).json({ document_region: await retrieveDocumentRegion(req.scope, req.params.id) })
}

export async function DELETE(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse<{ id: string; object: "document_region"; deleted: boolean }>
) {
  await deleteDocumentRegionWorkflow(req.scope).run({ input: req.params.id })
  res.status(200).json({ id: req.params.id, object: "document_region", deleted: true })
}
