import { MedusaError } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { documentService } from "../../shared-steps/document-service"

// A country takes its states or provinces with it; requirements go with their region.
export const deleteDocumentRegionsStep = createStep(
  "delete-document-regions",
  async (id: string, { container }) => {
    const service = documentService(container)
    const [region] = await service.listDocumentRegions({ id }, { select: ["id"] })
    if (!region) {
      throw new MedusaError(MedusaError.Types.NOT_FOUND, `Document region with id ${id} was not found`)
    }
    const children = await service.listDocumentRegions({ parent_id: id }, { select: ["id"] })
    const ids = [id, ...children.map((child) => child.id)]
    await service.softDeleteDocumentRegions(ids)
    return new StepResponse({ id }, ids)
  },
  async (ids, { container }) => {
    if (!ids?.length) {
      return
    }
    await documentService(container).restoreDocumentRegions(ids)
  }
)
