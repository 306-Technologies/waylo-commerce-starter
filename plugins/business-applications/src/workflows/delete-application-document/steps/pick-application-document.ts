import { MedusaError } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import type { DraftApplication } from "../../shared-steps/load-draft-business-application"

export const pickApplicationDocumentStep = createStep(
  "pick-application-document",
  async (input: { application: DraftApplication; document_id: string }) => {
    const document = input.application.documents.find((candidate) => candidate.id === input.document_id)
    if (!document) {
      throw new MedusaError(MedusaError.Types.NOT_FOUND, `Document with id ${input.document_id} was not found`)
    }
    return new StepResponse({ document_ids: [document.id], file_ids: [document.file_id] })
  }
)
