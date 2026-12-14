import { MedusaError } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { loadApplicantRequirements } from "../../../business-applications/load-requirements"
import { documentUploadProblem } from "../../../business-applications/uploads"
import type { DraftApplication } from "../../shared-steps/load-draft-business-application"

export type DocumentUpload = {
  requirement_code: string
  side: "front" | "back"
  file_name: string
  mime_type: string
  size: number
  content_base64: string
}

export const planApplicationDocumentUploadStep = createStep(
  "plan-application-document-upload",
  async (input: { application: DraftApplication; upload: DocumentUpload }, { container }) => {
    const { application, upload } = input
    const requirements = await loadApplicantRequirements(container, application)
    const problem = documentUploadProblem(requirements, upload)
    if (problem) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, problem)
    }
    const requirement = requirements.find((candidate) => candidate.code === upload.requirement_code)
    const replaced = application.documents.find(
      (document) => document.requirement_code === upload.requirement_code && document.side === upload.side
    )
    return new StepResponse({
      requirement_name: requirement?.name ?? upload.requirement_code,
      replaced_document_ids: replaced ? [replaced.id] : [],
      replaced_file_ids: replaced ? [replaced.file_id] : [],
    })
  }
)
