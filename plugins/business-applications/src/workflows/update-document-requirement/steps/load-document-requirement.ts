import { MedusaError } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { documentService } from "../../shared-steps/document-service"

export const loadDocumentRequirementStep = createStep(
  "load-document-requirement",
  async (id: string, { container }) => {
    const [requirement] = await documentService(container).listDocumentRequirements(
      { id },
      { select: ["id", "document_region_id"] }
    )
    if (!requirement) {
      throw new MedusaError(MedusaError.Types.NOT_FOUND, `Document requirement with id ${id} was not found`)
    }
    return new StepResponse({ id: requirement.id, document_region_id: requirement.document_region_id })
  }
)
