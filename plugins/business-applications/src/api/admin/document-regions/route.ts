import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import type { AdminCreateDocumentRegion, AdminListDocumentRegionsQuery } from "../../../schemas/document-requirements"
import { createDocumentRegionWorkflow } from "../../../workflows"
import { type DocumentRegion, listDocumentRegions, retrieveDocumentRegion } from "../../projections/document-region"

export async function GET(
  req: AuthenticatedMedusaRequest<unknown, AdminListDocumentRegionsQuery>,
  res: MedusaResponse<{ document_regions: DocumentRegion[]; count: number; limit: number; offset: number }>
) {
  const { skip = 0, take } = req.queryConfig.pagination
  const { document_regions, count } = await listDocumentRegions(
    req.scope,
    { parent_id: req.validatedQuery.parent_id },
    { skip, take }
  )
  res.status(200).json({ document_regions, count, limit: take ?? document_regions.length, offset: skip })
}

export async function POST(
  req: AuthenticatedMedusaRequest<AdminCreateDocumentRegion>,
  res: MedusaResponse<{ document_region: DocumentRegion }>
) {
  const { result } = await createDocumentRegionWorkflow(req.scope).run({ input: req.validatedBody })
  res.status(201).json({ document_region: await retrieveDocumentRegion(req.scope, result.id) })
}
