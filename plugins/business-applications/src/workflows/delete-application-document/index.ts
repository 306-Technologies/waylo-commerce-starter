import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { deleteBusinessApplicationFilesStep } from "../shared-steps/delete-files"
import { loadDraftBusinessApplicationStep } from "../shared-steps/load-draft-business-application"
import { softDeleteApplicationDocumentsStep } from "../shared-steps/soft-delete-application-documents"
import { pickApplicationDocumentStep } from "./steps/pick-application-document"

export const deleteApplicationDocumentWorkflow = createWorkflow(
  "delete-application-document",
  function (input: { customer_id: string; document_id: string }) {
    const application = loadDraftBusinessApplicationStep(input.customer_id)
    const pickInput = transform({ application, input }, ({ application, input }) => ({
      application,
      document_id: input.document_id,
    }))
    const picked = pickApplicationDocumentStep(pickInput)
    const documentIds = transform({ picked }, ({ picked }) => picked.document_ids)
    softDeleteApplicationDocumentsStep(documentIds)
    const fileIds = transform({ picked }, ({ picked }) => picked.file_ids)
    deleteBusinessApplicationFilesStep(fileIds)
    return new WorkflowResponse(picked)
  }
)
