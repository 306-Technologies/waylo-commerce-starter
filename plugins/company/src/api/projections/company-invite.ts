import type { MedusaContainer } from "@medusajs/framework/types"
import type { StoreApiComponents } from "@waylo-commerce/types"
import { type CompanyInviteStatus, inviteStatus } from "../../invites/invite-status"
import { COMPANY_MODULE } from "../../modules/company"
import type CompanyModuleService from "../../modules/company/service"

export type CompanyInviteResponse = StoreApiComponents["schemas"]["CompanyInvite"]

export type CompanyInviteRow = Awaited<ReturnType<CompanyModuleService["listCompanyInvites"]>>[number]

export const toCompanyInvite = (row: CompanyInviteRow, now: Date = new Date()): CompanyInviteResponse => ({
  id: row.id,
  company_id: row.company_id,
  email: row.email,
  role: row.role,
  status: inviteStatus(row, now),
  expires_at: new Date(row.expires_at).toISOString(),
  accepted_at: row.accepted_at ? new Date(row.accepted_at).toISOString() : null,
  created_at: new Date(row.created_at).toISOString(),
  updated_at: new Date(row.updated_at).toISOString(),
})

const DEFAULT_STATUSES: CompanyInviteStatus[] = ["pending", "expired"]

// Status is derived from the dates, so the list reads the company's invites and filters them here. A company has few.
export async function listCompanyInvites(
  container: MedusaContainer,
  companyId: string,
  { status, limit, offset }: { status?: CompanyInviteStatus[]; limit: number; offset: number },
): Promise<{ company_invites: CompanyInviteResponse[]; count: number }> {
  const companies = container.resolve<CompanyModuleService>(COMPANY_MODULE)
  const rows = await companies.listCompanyInvites({ company_id: companyId }, { order: { created_at: "DESC" } })
  const wanted = new Set(status?.length ? status : DEFAULT_STATUSES)
  const now = new Date()
  const matching = rows.map((row) => toCompanyInvite(row, now)).filter((invite) => wanted.has(invite.status))
  return { company_invites: matching.slice(offset, offset + limit), count: matching.length }
}

export async function retrieveCompanyInvite(container: MedusaContainer, id: string): Promise<CompanyInviteResponse> {
  const companies = container.resolve<CompanyModuleService>(COMPANY_MODULE)
  return toCompanyInvite(await companies.retrieveCompanyInvite(id))
}
