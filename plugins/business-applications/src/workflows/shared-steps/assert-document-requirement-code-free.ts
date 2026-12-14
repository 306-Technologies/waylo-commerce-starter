import { MedusaError } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { documentService } from "./document-service"

export type AssertDocumentRequirementCodeFreeInput = {
  document_region_id: string
  code: string
  except_id?: string
}

export const assertDocumentRequirementCodeFreeStep = createStep(
  "assert-document-requirement-code-free",
  async (input: AssertDocumentRequirementCodeFreeInput, { container }) => {
    const service = documentService(container)
    const [region] = await service.listDocumentRegions({ id: input.document_region_id }, { select: ["id"] })
    if (!region) {
      throw new MedusaError(
        MedusaError.Types.NOT_FOUND,
        `Document region with id ${input.document_region_id} was not found`
      )
    }
    const taken = await service.listDocumentRequirements(
      { document_region_id: input.document_region_id, code: input.code },
      { select: ["id"] }
    )
    if (taken.some((requirement) => requirement.id !== input.except_id)) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, `This region already has a document with code ${input.code}`)
    }
    return new StepResponse(undefined)
  }
)
