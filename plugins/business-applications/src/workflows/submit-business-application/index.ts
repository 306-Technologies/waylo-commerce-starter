import { emitEventStep } from "@medusajs/medusa/core-flows"
import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { BUSINESS_APPLICATION_EVENTS } from "../../business-applications/events"
import { loadDraftBusinessApplicationStep } from "../shared-steps/load-draft-business-application"
import { updateBusinessApplicationStep } from "../shared-steps/update-business-application"
import { checkBusinessApplicationCompleteStep } from "./steps/check-business-application-complete"

export const submitBusinessApplicationWorkflow = createWorkflow(
  "submit-business-application",
  function (customerId: string) {
    const application = loadDraftBusinessApplicationStep(customerId)
    checkBusinessApplicationCompleteStep(application)
    const update = transform({ application }, ({ application }) => ({
      id: application.id,
      status: "submitted" as const,
      submitted_at: new Date(),
    }))
    const result = updateBusinessApplicationStep(update)
    const event = transform({ application }, ({ application }) => ({
      eventName: BUSINESS_APPLICATION_EVENTS.SUBMITTED,
      data: { id: application.id, customer_id: application.customer_id },
    }))
    emitEventStep(event)
    return new WorkflowResponse(result)
  }
)
