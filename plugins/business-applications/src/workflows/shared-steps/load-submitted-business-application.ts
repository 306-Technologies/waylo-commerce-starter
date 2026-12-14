import { MedusaError } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { type ApplicationFields, toApplicationFields } from "../../business-applications/fields"
import { documentService } from "./document-service"

export type SubmittedApplication = {
  id: string
  customer_id: string
  email: string
  country_code: string
  fields: ApplicationFields
}

// Only a submitted application can be approved or rejected, once.
export const loadSubmittedBusinessApplicationStep = createStep(
  "load-submitted-business-application",
  async (id: string, { container }) => {
    const [row] = await documentService(container).listBusinessApplications({ id })
    if (!row) {
      throw new MedusaError(MedusaError.Types.NOT_FOUND, `Business application with id ${id} was not found`)
    }
    if (row.status !== "submitted") {
      throw new MedusaError(MedusaError.Types.NOT_ALLOWED, `This application is ${row.status}, not waiting for review`)
    }
    return new StepResponse<SubmittedApplication>({
      id: row.id,
      customer_id: row.customer_id,
      email: row.email,
      country_code: row.country_code,
      fields: toApplicationFields(row.fields),
    })
  }
)
