import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { documentService } from "../../shared-steps/document-service"
import type { NewBusinessApplication } from "./plan-business-application"

export const createBusinessApplicationStep = createStep(
  "create-business-application",
  async (data: NewBusinessApplication, { container }) => {
    const application = await documentService(container).createBusinessApplications({ ...data, fields: {} })
    return new StepResponse({ id: application.id }, application.id)
  },
  async (id, { container }) => {
    if (!id) {
      return
    }
    await documentService(container).deleteBusinessApplications(id)
  }
)
