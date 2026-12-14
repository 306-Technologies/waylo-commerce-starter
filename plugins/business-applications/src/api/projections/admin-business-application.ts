import type { IFileModuleService, MedusaContainer } from "@medusajs/framework/types"
import { MedusaError, Modules } from "@medusajs/framework/utils"
import type { AdminApiComponents } from "@waylo-commerce/types"
import { toApplicationFields } from "../../business-applications/fields"
import { loadApplicantRequirements } from "../../business-applications/load-requirements"
import { BUSINESS_APPLICATION_MODULE } from "../../modules/business-application"
import type BusinessApplicationModuleService from "../../modules/business-application/service"
import type { PrivateFile } from "./business-application"

export type AdminBusinessApplication = AdminApiComponents["schemas"]["AdminBusinessApplication"]
export type BusinessApplicationStatus = AdminApiComponents["schemas"]["BusinessApplicationStatus"]

const service = (container: MedusaContainer) =>
  container.resolve<BusinessApplicationModuleService>(BUSINESS_APPLICATION_MODULE)

type ApplicationRow = Awaited<ReturnType<BusinessApplicationModuleService["listBusinessApplications"]>>[number]

const iso = (value: Date | string | null): string | null => (value ? new Date(value).toISOString() : null)

async function toAdminApplication(container: MedusaContainer, row: ApplicationRow): Promise<AdminBusinessApplication> {
  return {
    id: row.id,
    status: row.status,
    customer_id: row.customer_id,
    email: row.email,
    country_code: row.country_code,
    province_code: row.province_code,
    fields: toApplicationFields(row.fields),
    requirements: await loadApplicantRequirements(container, row),
    documents: row.documents
      .map((document) => ({
        id: document.id,
        requirement_code: document.requirement_code,
        requirement_name: document.requirement_name,
        side: document.side,
        file_name: document.file_name,
        mime_type: document.mime_type,
        size: document.size,
        parsed_fields: toApplicationFields(document.parsed_fields),
        created_at: new Date(document.created_at).toISOString(),
      }))
      .sort((a, b) => a.requirement_name.localeCompare(b.requirement_name) || a.side.localeCompare(b.side)),
    signature:
      row.signer_name && row.signed_at
        ? { signer_name: row.signer_name, signed_at: new Date(row.signed_at).toISOString(), signed_ip: row.signed_ip }
        : null,
    submitted_at: iso(row.submitted_at),
    reviewed_at: iso(row.reviewed_at),
    reviewed_by: row.reviewed_by,
    rejection_reason: row.rejection_reason,
    company_id: row.company_id,
    created_at: new Date(row.created_at).toISOString(),
    updated_at: new Date(row.updated_at).toISOString(),
  }
}

const REVIEWABLE: BusinessApplicationStatus[] = ["submitted", "approved", "rejected"]

export async function listAdminApplications(
  container: MedusaContainer,
  filters: { status?: BusinessApplicationStatus[] },
  pagination: { skip: number; take?: number }
): Promise<{ business_applications: AdminBusinessApplication[]; count: number }> {
  const [rows, count] = await service(container).listAndCountBusinessApplications(
    { status: filters.status?.length ? filters.status : REVIEWABLE },
    {
      relations: ["documents"],
      order: { submitted_at: "DESC", created_at: "DESC" },
      skip: pagination.skip,
      take: pagination.take,
    }
  )
  return {
    business_applications: await Promise.all(rows.map((row) => toAdminApplication(container, row))),
    count,
  }
}

async function findApplication(container: MedusaContainer, id: string): Promise<ApplicationRow> {
  const [row] = await service(container).listBusinessApplications({ id }, { relations: ["documents"] })
  if (!row) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, `Business application with id ${id} was not found`)
  }
  return row
}

export async function retrieveAdminApplication(container: MedusaContainer, id: string): Promise<AdminBusinessApplication> {
  return toAdminApplication(container, await findApplication(container, id))
}

const readFile = (container: MedusaContainer, fileId: string) =>
  container.resolve<IFileModuleService>(Modules.FILE).getAsBuffer(fileId)

export async function readAdminDocument(container: MedusaContainer, id: string, documentId: string): Promise<PrivateFile> {
  const document = (await findApplication(container, id)).documents.find((candidate) => candidate.id === documentId)
  if (!document) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, `Document with id ${documentId} was not found`)
  }
  return { file_name: document.file_name, mime_type: document.mime_type, content: await readFile(container, document.file_id) }
}

export async function readAdminSignature(container: MedusaContainer, id: string): Promise<PrivateFile> {
  const application = await findApplication(container, id)
  if (!application.signature_file_id) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "This application isn't signed")
  }
  return { file_name: "signature.png", mime_type: "image/png", content: await readFile(container, application.signature_file_id) }
}
