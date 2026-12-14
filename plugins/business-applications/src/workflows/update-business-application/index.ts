import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { deleteBusinessApplicationFilesStep } from "../shared-steps/delete-files"
import { loadDraftBusinessApplicationStep } from "../shared-steps/load-draft-business-application"
import { softDeleteApplicationDocumentsStep } from "../shared-steps/soft-delete-application-documents"
import { updateBusinessApplicationStep } from "../shared-steps/update-business-application"
import { type ApplicationChanges, planBusinessApplicationUpdateStep } from "./steps/plan-business-application-update"

export const updateBusinessApplicationWorkflow = createWorkflow(
  "update-business-application",
  function (input: { customer_id: string; changes: ApplicationChanges }) {
    const application = loadDraftBusinessApplicationStep(input.customer_id)
    const planInput = transform({ application, input }, ({ application, input }) => ({
      application,
      changes: input.changes,
    }))
    const plan = planBusinessApplicationUpdateStep(planInput)
    const update = transform({ plan }, ({ plan }) => plan.update)
    const result = updateBusinessApplicationStep(update)
    const documentIds = transform({ plan }, ({ plan }) => plan.drop_document_ids)
    softDeleteApplicationDocumentsStep(documentIds)
    const fileIds = transform({ plan }, ({ plan }) => plan.drop_file_ids)
    deleteBusinessApplicationFilesStep(fileIds)
    return new WorkflowResponse(result)
  }
)
