import { createWorkflow, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { createDocumentRegionStep } from "./steps/create-document-region"
import { type CreateDocumentRegionInput, planDocumentRegionStep } from "./steps/plan-document-region"

export const createDocumentRegionWorkflow = createWorkflow(
  "create-document-region",
  function (input: CreateDocumentRegionInput) {
    const data = planDocumentRegionStep(input)
    return new WorkflowResponse(createDocumentRegionStep(data))
  }
)
