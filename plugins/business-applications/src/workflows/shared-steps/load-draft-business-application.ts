import { MedusaError } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { type ApplicationFields, toApplicationFields } from "../../business-applications/fields"
import { documentService } from "./document-service"

export type DraftApplication = {
  id: string
  customer_id: string
  country_code: string
  province_code: string | null
  fields: ApplicationFields
  signature_file_id: string | null
  documents: { id: string; requirement_code: string; side: "front" | "back"; file_id: string }[]
}

// The applicant's own latest application, which they can only change while it's a draft.
export const loadDraftBusinessApplicationStep = createStep(
  "load-draft-business-application",
  async (customerId: string, { container }) => {
    const [row] = await documentService(container).listBusinessApplications(
      { customer_id: customerId },
      { relations: ["documents"], order: { created_at: "DESC" }, take: 1 }
    )
    if (!row) {
      throw new MedusaError(MedusaError.Types.NOT_FOUND, "You haven't started an application")
    }
    if (row.status !== "draft") {
      throw new MedusaError(MedusaError.Types.NOT_ALLOWED, `Your application is ${row.status} and can't be changed`)
    }
    return new StepResponse<DraftApplication>({
      id: row.id,
      customer_id: row.customer_id,
      country_code: row.country_code,
      province_code: row.province_code,
      fields: toApplicationFields(row.fields),
      signature_file_id: row.signature_file_id,
      documents: row.documents.map((document) => ({
        id: document.id,
        requirement_code: document.requirement_code,
        side: document.side,
        file_id: document.file_id,
      })),
    })
  }
)
