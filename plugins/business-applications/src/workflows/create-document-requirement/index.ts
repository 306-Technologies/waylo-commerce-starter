import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { assertDocumentRequirementCodeFreeStep } from "../shared-steps/assert-document-requirement-code-free"
import {
  type CreateDocumentRequirementInput,
  createDocumentRequirementStep,
} from "./steps/create-document-requirement"

export const createDocumentRequirementWorkflow = createWorkflow(
  "create-document-requirement",
  function (input: CreateDocumentRequirementInput) {
    const check = transform({ input }, ({ input }) => ({
      document_region_id: input.document_region_id,
      code: input.code,
    }))
    assertDocumentRequirementCodeFreeStep(check)
    return new WorkflowResponse(createDocumentRequirementStep(input))
  }
)
