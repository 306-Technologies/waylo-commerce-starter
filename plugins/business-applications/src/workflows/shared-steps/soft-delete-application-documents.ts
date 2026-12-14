import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { documentService } from "./document-service"

export const softDeleteApplicationDocumentsStep = createStep(
  "soft-delete-application-documents",
  async (ids: string[], { container }) => {
    if (ids.length) {
      await documentService(container).softDeleteApplicationDocuments(ids)
    }
    return new StepResponse(undefined, ids)
  },
  async (ids, { container }) => {
    if (!ids?.length) {
      return
    }
    await documentService(container).restoreApplicationDocuments(ids)
  }
)
