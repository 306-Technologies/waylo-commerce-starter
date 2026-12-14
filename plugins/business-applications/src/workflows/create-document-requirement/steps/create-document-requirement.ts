import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { documentService } from "../../shared-steps/document-service"
import type { DocumentRequirementFields } from "../../shared-steps/requirement-fields"

export type CreateDocumentRequirementInput = DocumentRequirementFields & { document_region_id: string }

export const createDocumentRequirementStep = createStep(
  "create-document-requirement",
  async (input: CreateDocumentRequirementInput, { container }) => {
    const requirement = await documentService(container).createDocumentRequirements({
      document_region_id: input.document_region_id,
      code: input.code,
      name: input.name,
      needs_back: input.needs_back,
      is_required: input.is_required,
    })
    return new StepResponse({ id: requirement.id }, requirement.id)
  },
  async (id, { container }) => {
    if (!id) {
      return
    }
    await documentService(container).deleteDocumentRequirements(id)
  }
)
