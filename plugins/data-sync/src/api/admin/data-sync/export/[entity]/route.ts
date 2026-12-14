import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import type { ExportQuery } from "../../../../../schemas/data-sync"
import { type ExportPage, readExportPage } from "../../../../projections/export"

export async function GET(req: AuthenticatedMedusaRequest<unknown, ExportQuery>, res: MedusaResponse<ExportPage>) {
  res.status(200).json(await readExportPage(req.scope, req.params.entity, req.validatedQuery))
}
