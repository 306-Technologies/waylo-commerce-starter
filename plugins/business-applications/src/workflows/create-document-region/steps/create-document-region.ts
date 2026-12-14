import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { documentService } from "../../shared-steps/document-service"
import type { DocumentRegionData } from "./plan-document-region"

export const createDocumentRegionStep = createStep(
  "create-document-region",
  async (data: DocumentRegionData, { container }) => {
    const region = await documentService(container).createDocumentRegions(data)
    return new StepResponse({ id: region.id }, region.id)
  },
  async (id, { container }) => {
    if (!id) {
      return
    }
    await documentService(container).deleteDocumentRegions(id)
  }
)
