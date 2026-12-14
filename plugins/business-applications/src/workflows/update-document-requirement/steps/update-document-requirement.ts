import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { documentService } from "../../shared-steps/document-service"
import type { DocumentRequirementFields } from "../../shared-steps/requirement-fields"

export type UpdateDocumentRequirementInput = DocumentRequirementFields & { id: string }

const fieldsOf = (row: UpdateDocumentRequirementInput) => ({
  id: row.id,
  code: row.code,
  name: row.name,
  needs_back: row.needs_back,
  is_required: row.is_required,
})

export const updateDocumentRequirementStep = createStep(
  "update-document-requirement",
  async (input: UpdateDocumentRequirementInput, { container }) => {
    const service = documentService(container)
    const [previous] = await service.listDocumentRequirements({ id: input.id })
    await service.updateDocumentRequirements(fieldsOf(input))
    return new StepResponse({ id: input.id }, previous && fieldsOf(previous))
  },
  async (previous, { container }) => {
    if (!previous) {
      return
    }
    await documentService(container).updateDocumentRequirements(previous)
  }
)
