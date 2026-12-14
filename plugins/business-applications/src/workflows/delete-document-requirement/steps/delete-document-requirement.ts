import { MedusaError } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { documentService } from "../../shared-steps/document-service"

export const deleteDocumentRequirementStep = createStep(
  "delete-document-requirement",
  async (id: string, { container }) => {
    const service = documentService(container)
    const [requirement] = await service.listDocumentRequirements({ id }, { select: ["id"] })
    if (!requirement) {
      throw new MedusaError(MedusaError.Types.NOT_FOUND, `Document requirement with id ${id} was not found`)
    }
    await service.softDeleteDocumentRequirements(id)
    return new StepResponse({ id }, id)
  },
  async (id, { container }) => {
    if (!id) {
      return
    }
    await documentService(container).restoreDocumentRequirements(id)
  }
)
