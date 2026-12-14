import { createWorkflow, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { deleteDocumentRequirementStep } from "./steps/delete-document-requirement"

export const deleteDocumentRequirementWorkflow = createWorkflow("delete-document-requirement", function (id: string) {
  return new WorkflowResponse(deleteDocumentRequirementStep(id))
})
