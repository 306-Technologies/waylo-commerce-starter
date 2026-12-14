import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { assertDocumentRequirementCodeFreeStep } from "../shared-steps/assert-document-requirement-code-free"
import { loadDocumentRequirementStep } from "./steps/load-document-requirement"
import {
  type UpdateDocumentRequirementInput,
  updateDocumentRequirementStep,
} from "./steps/update-document-requirement"

export const updateDocumentRequirementWorkflow = createWorkflow(
  "update-document-requirement",
  function (input: UpdateDocumentRequirementInput) {
    const existing = loadDocumentRequirementStep(input.id)
    const check = transform({ input, existing }, ({ input, existing }) => ({
      document_region_id: existing.document_region_id,
      code: input.code,
      except_id: existing.id,
    }))
    assertDocumentRequirementCodeFreeStep(check)
    return new WorkflowResponse(updateDocumentRequirementStep(input))
  }
)
