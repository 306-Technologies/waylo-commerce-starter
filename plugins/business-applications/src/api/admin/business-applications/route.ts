import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import type { AdminListBusinessApplicationsQuery } from "../../../schemas/business-applications"
import { type AdminBusinessApplication, listAdminApplications } from "../../projections/admin-business-application"

export async function GET(
  req: AuthenticatedMedusaRequest<unknown, AdminListBusinessApplicationsQuery>,
  res: MedusaResponse<{ business_applications: AdminBusinessApplication[]; count: number; limit: number; offset: number }>
) {
  const { skip = 0, take } = req.queryConfig.pagination
  const { business_applications, count } = await listAdminApplications(
    req.scope,
    { status: req.validatedQuery.status },
    { skip, take }
  )
  res.status(200).json({ business_applications, count, limit: take ?? business_applications.length, offset: skip })
}
