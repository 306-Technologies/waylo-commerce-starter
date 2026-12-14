import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { fillEmptyFields } from "../../business-applications/fields"
import { deleteBusinessApplicationFilesStep } from "../shared-steps/delete-files"
import { loadDraftBusinessApplicationStep } from "../shared-steps/load-draft-business-application"
import { softDeleteApplicationDocumentsStep } from "../shared-steps/soft-delete-application-documents"
import { storeBusinessApplicationFileStep } from "../shared-steps/store-business-application-file"
import { updateBusinessApplicationStep } from "../shared-steps/update-business-application"
import { createApplicationDocumentStep } from "./steps/create-application-document"
import { parseApplicationDocumentStep } from "./steps/parse-application-document"
import { type DocumentUpload, planApplicationDocumentUploadStep } from "./steps/plan-application-document-upload"

// Stores one side of a document privately, replacing an earlier upload of it, and fills the application's empty
// fields from what Waylo AI reads on it.
export const uploadApplicationDocumentWorkflow = createWorkflow(
  "upload-application-document",
  function (input: { customer_id: string; upload: DocumentUpload }) {
    const application = loadDraftBusinessApplicationStep(input.customer_id)
    const planInput = transform({ application, input }, ({ application, input }) => ({
      application,
      upload: input.upload,
    }))
    const plan = planApplicationDocumentUploadStep(planInput)
    const parsed = parseApplicationDocumentStep(input.upload)
    const fileInput = transform({ input }, ({ input }) => ({
      file_name: input.upload.file_name,
      mime_type: input.upload.mime_type,
      content_base64: input.upload.content_base64,
    }))
    const file = storeBusinessApplicationFileStep(fileInput)
    const replacedIds = transform({ plan }, ({ plan }) => plan.replaced_document_ids)
    softDeleteApplicationDocumentsStep(replacedIds)
    const documentInput = transform({ application, input, plan, file, parsed }, (data) => ({
      application_id: data.application.id,
      requirement_code: data.input.upload.requirement_code,
      requirement_name: data.plan.requirement_name,
      side: data.input.upload.side,
      file_id: data.file.file_id,
      file_name: data.input.upload.file_name,
      mime_type: data.input.upload.mime_type,
      size: data.input.upload.size,
      parsed_fields: data.parsed,
    }))
    createApplicationDocumentStep(documentInput)
    const fieldsUpdate = transform({ application, parsed }, ({ application, parsed }) => ({
      id: application.id,
      fields: fillEmptyFields(application.fields, parsed),
    }))
    const result = updateBusinessApplicationStep(fieldsUpdate)
    const replacedFiles = transform({ plan }, ({ plan }) => plan.replaced_file_ids)
    deleteBusinessApplicationFilesStep(replacedFiles)
    return new WorkflowResponse(result)
  }
)
