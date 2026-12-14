import { createWorkflow, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { deleteDocumentRegionsStep } from "./steps/delete-document-regions"

export const deleteDocumentRegionWorkflow = createWorkflow("delete-document-region", function (id: string) {
  return new WorkflowResponse(deleteDocumentRegionsStep(id))
})
