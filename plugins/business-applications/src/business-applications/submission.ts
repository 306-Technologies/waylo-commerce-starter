import { type ApplicationFields, FIELD_LABELS, REQUIRED_FIELDS } from "./fields"
import type { RequirementFields } from "./requirements"

export type UploadedSide = { requirement_code: string; side: "front" | "back" }

// Everything that stops an application being submitted, as sentences an applicant can act on.
export function missingForSubmission(input: {
  requirements: RequirementFields[]
  documents: UploadedSide[]
  fields: ApplicationFields
  signed: boolean
}): string[] {
  const uploaded = new Set(input.documents.map((document) => `${document.requirement_code}:${document.side}`))
  const problems: string[] = []
  for (const requirement of input.requirements.filter((candidate) => candidate.is_required)) {
    if (!uploaded.has(`${requirement.code}:front`)) {
      problems.push(`Upload your ${requirement.name}${requirement.needs_back ? " (front)" : ""}`)
    }
    if (requirement.needs_back && !uploaded.has(`${requirement.code}:back`)) {
      problems.push(`Upload the back of your ${requirement.name}`)
    }
  }
  for (const key of REQUIRED_FIELDS) {
    if (!input.fields[key]) {
      problems.push(`Enter the ${FIELD_LABELS[key].toLowerCase()}`)
    }
  }
  if (!input.signed) {
    problems.push("Sign the application")
  }
  return problems
}
