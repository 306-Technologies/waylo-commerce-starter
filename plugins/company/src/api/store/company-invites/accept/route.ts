import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import type { CompanyInviteToken } from "../../../../schemas/invites"
import { acceptCompanyInviteWorkflow } from "../../../../workflows/accept-company-invite"
import { type EmployeeResponse, listEmployees } from "../../../projections/employee"

export async function POST(
  req: AuthenticatedMedusaRequest<CompanyInviteToken>,
  res: MedusaResponse<{ employee: EmployeeResponse }>,
) {
  const { result } = await acceptCompanyInviteWorkflow(req.scope).run({
    input: { token: req.validatedBody.token, customer_id: req.auth_context.actor_id },
  })
  const {
    employees: [employee],
  } = await listEmployees(req.scope, { company_id: result.company_id, id: result.id }, { skip: 0, take: 1 })
  if (!employee) {
    throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, `Employee ${result.id} was created but could not be read back`)
  }
  res.status(200).json({ employee })
}
