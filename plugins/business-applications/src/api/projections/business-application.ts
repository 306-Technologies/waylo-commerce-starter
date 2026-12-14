import type { IFileModuleService, MedusaContainer } from "@medusajs/framework/types"
import { MedusaError, Modules } from "@medusajs/framework/utils"
import type { StoreApiComponents } from "@waylo-commerce/types"
import { toApplicationFields } from "../../business-applications/fields"
import { BUSINESS_APPLICATION_MODULE } from "../../modules/business-application"
import type BusinessApplicationModuleService from "../../modules/business-application/service"
import { listApplicantRequirements } from "./document-region"

export type StoreBusinessApplication = StoreApiComponents["schemas"]["StoreBusinessApplication"]

const service = (container: MedusaContainer) =>
  container.resolve<BusinessApplicationModuleService>(BUSINESS_APPLICATION_MODULE)

const iso = (value: Date | string | null): string | null => (value ? new Date(value).toISOString() : null)

export async function findLatestApplication(container: MedusaContainer, customerId: string) {
  const [row] = await service(container).listBusinessApplications(
    { customer_id: customerId },
    { relations: ["documents"], order: { created_at: "DESC" }, take: 1 }
  )
  return row ?? null
}

export async function retrieveStoreApplication(
  container: MedusaContainer,
  customerId: string
): Promise<StoreBusinessApplication> {
  const row = await findLatestApplication(container, customerId)
  if (!row) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "You haven't started an application")
  }
  const requirements = await listApplicantRequirements(container, {
    country_code: row.country_code,
    province_code: row.province_code ?? undefined,
  })
  return {
    id: row.id,
    status: row.status,
    country_code: row.country_code,
    province_code: row.province_code,
    fields: toApplicationFields(row.fields),
    requirements,
    documents: row.documents
      .map((document) => ({
        id: document.id,
        requirement_code: document.requirement_code,
        requirement_name: document.requirement_name,
        side: document.side,
        file_name: document.file_name,
        mime_type: document.mime_type,
        size: document.size,
        created_at: new Date(document.created_at).toISOString(),
      }))
      .sort((a, b) => a.requirement_name.localeCompare(b.requirement_name) || a.side.localeCompare(b.side)),
    signature:
      row.signer_name && row.signed_at
        ? { signer_name: row.signer_name, signed_at: new Date(row.signed_at).toISOString() }
        : null,
    rejection_reason: row.rejection_reason,
    submitted_at: iso(row.submitted_at),
    created_at: new Date(row.created_at).toISOString(),
    updated_at: new Date(row.updated_at).toISOString(),
  }
}

export type PrivateFile = { file_name: string; mime_type: string; content: Buffer }

export async function readApplicantDocument(
  container: MedusaContainer,
  customerId: string,
  documentId: string
): Promise<PrivateFile> {
  const application = await findLatestApplication(container, customerId)
  const document = application?.documents.find((candidate) => candidate.id === documentId)
  if (!document) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, `Document with id ${documentId} was not found`)
  }
  const content = await container.resolve<IFileModuleService>(Modules.FILE).getAsBuffer(document.file_id)
  return { file_name: document.file_name, mime_type: document.mime_type, content }
}
