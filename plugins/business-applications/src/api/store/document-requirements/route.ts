import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import type { StoreListDocumentRequirementsQuery } from "../../../schemas/document-requirements"
import { listApplicantRequirements, type StoreDocumentRequirement } from "../../projections/document-region"

export async function GET(
  req: MedusaRequest<unknown, StoreListDocumentRequirementsQuery>,
  res: MedusaResponse<{ document_requirements: StoreDocumentRequirement[] }>
) {
  res.status(200).json({ document_requirements: await listApplicantRequirements(req.scope, req.validatedQuery) })
}
