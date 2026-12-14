import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { createDocumentParser } from "../../../business-applications/document-parser"
import type { ApplicationFields } from "../../../business-applications/fields"
import type { DocumentUpload } from "./plan-application-document-upload"

export const parseApplicationDocumentStep = createStep(
  "parse-application-document",
  async (upload: DocumentUpload) => {
    const fields = await createDocumentParser().parse({
      requirement_code: upload.requirement_code,
      side: upload.side,
      mime_type: upload.mime_type,
      content: Buffer.from(upload.content_base64, "base64"),
    })
    return new StepResponse<ApplicationFields>(fields)
  }
)
