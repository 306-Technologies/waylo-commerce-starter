import type { RequirementFields } from "./requirements"

export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024
export const MAX_SIGNATURE_BYTES = 1024 * 1024
export const DOCUMENT_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "application/pdf"]
export const SIGNATURE_MIME_TYPES = ["image/png"]

// Why an upload of this side of this document isn't accepted, or null when it is.
export function documentUploadProblem(
  requirements: RequirementFields[],
  upload: { requirement_code: string; side: "front" | "back"; mime_type: string }
): string | null {
  const requirement = requirements.find((candidate) => candidate.code === upload.requirement_code)
  if (!requirement) {
    return `This application doesn't ask for ${upload.requirement_code}`
  }
  if (upload.side === "back" && !requirement.needs_back) {
    return `${requirement.name} only needs the front`
  }
  if (!DOCUMENT_MIME_TYPES.includes(upload.mime_type)) {
    return "Upload a JPEG, PNG, WebP, HEIC or PDF"
  }
  return null
}
