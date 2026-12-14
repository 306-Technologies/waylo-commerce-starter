import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { deleteBusinessApplicationFilesStep } from "../shared-steps/delete-files"
import { loadDraftBusinessApplicationStep } from "../shared-steps/load-draft-business-application"
import { storeBusinessApplicationFileStep } from "../shared-steps/store-business-application-file"
import { updateBusinessApplicationStep } from "../shared-steps/update-business-application"

export type SignBusinessApplicationInput = {
  customer_id: string
  signer_name: string
  signed_ip: string | null
  content_base64: string
}

export const signBusinessApplicationWorkflow = createWorkflow(
  "sign-business-application",
  function (input: SignBusinessApplicationInput) {
    const application = loadDraftBusinessApplicationStep(input.customer_id)
    const fileInput = transform({ input }, ({ input }) => ({
      file_name: "signature.png",
      mime_type: "image/png",
      content_base64: input.content_base64,
    }))
    const file = storeBusinessApplicationFileStep(fileInput)
    const update = transform({ application, input, file }, ({ application, input, file }) => ({
      id: application.id,
      signer_name: input.signer_name,
      signature_file_id: file.file_id,
      signed_at: new Date(),
      signed_ip: input.signed_ip,
    }))
    const result = updateBusinessApplicationStep(update)
    const previousSignature = transform({ application }, ({ application }) =>
      application.signature_file_id ? [application.signature_file_id] : []
    )
    deleteBusinessApplicationFilesStep(previousSignature)
    return new WorkflowResponse(result)
  }
)
