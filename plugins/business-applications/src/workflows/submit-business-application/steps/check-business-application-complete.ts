import { MedusaError } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { loadApplicantRequirements } from "../../../business-applications/load-requirements"
import { missingForSubmission } from "../../../business-applications/submission"
import type { DraftApplication } from "../../shared-steps/load-draft-business-application"

export const checkBusinessApplicationCompleteStep = createStep(
  "check-business-application-complete",
  async (application: DraftApplication, { container }) => {
    const requirements = await loadApplicantRequirements(container, application)
    const missing = missingForSubmission({
      requirements,
      documents: application.documents,
      fields: application.fields,
      signed: Boolean(application.signature_file_id),
    })
    if (missing.length) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, `Your application isn't complete: ${missing.join("; ")}`)
    }
    return new StepResponse(undefined)
  }
)
