import { emitEventStep } from "@medusajs/medusa/core-flows"
import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { BUSINESS_APPLICATION_EVENTS } from "../../business-applications/events"
import { loadSubmittedBusinessApplicationStep } from "../shared-steps/load-submitted-business-application"
import { updateBusinessApplicationStep } from "../shared-steps/update-business-application"

export const rejectBusinessApplicationWorkflow = createWorkflow(
  "reject-business-application",
  function (input: { id: string; reason: string; reviewed_by: string }) {
    const application = loadSubmittedBusinessApplicationStep(input.id)
    const update = transform({ input }, ({ input }) => ({
      id: input.id,
      status: "rejected" as const,
      rejection_reason: input.reason,
      reviewed_at: new Date(),
      reviewed_by: input.reviewed_by,
    }))
    const result = updateBusinessApplicationStep(update)
    const event = transform({ application }, ({ application }) => ({
      eventName: BUSINESS_APPLICATION_EVENTS.REJECTED,
      data: { id: application.id, customer_id: application.customer_id },
    }))
    emitEventStep(event)
    return new WorkflowResponse(result)
  }
)
