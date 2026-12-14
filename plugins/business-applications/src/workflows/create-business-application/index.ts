import { createWorkflow, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { createBusinessApplicationStep } from "./steps/create-business-application"
import { type CreateBusinessApplicationInput, planBusinessApplicationStep } from "./steps/plan-business-application"

export const createBusinessApplicationWorkflow = createWorkflow(
  "create-business-application",
  function (input: CreateBusinessApplicationInput) {
    const data = planBusinessApplicationStep(input)
    return new WorkflowResponse(createBusinessApplicationStep(data))
  }
)
