import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import type { ApplicationFields } from "../../../business-applications/fields"
import { documentService } from "../../shared-steps/document-service"

export type NewApplicationDocument = {
  application_id: string
  requirement_code: string
  requirement_name: string
  side: "front" | "back"
  file_id: string
  file_name: string
  mime_type: string
  size: number
  parsed_fields: ApplicationFields
}

export const createApplicationDocumentStep = createStep(
  "create-application-document",
  async (data: NewApplicationDocument, { container }) => {
    const document = await documentService(container).createApplicationDocuments(data)
    return new StepResponse({ id: document.id }, document.id)
  },
  async (id, { container }) => {
    if (!id) {
      return
    }
    await documentService(container).deleteApplicationDocuments(id)
  }
)
