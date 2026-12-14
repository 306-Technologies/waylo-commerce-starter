import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { type ApplicationFields, toApplicationFields } from "../../../business-applications/fields"
import { loadApplicantRequirements } from "../../../business-applications/load-requirements"
import { normalizeCountryCode, normalizeProvinceCode } from "../../../business-applications/requirements"
import type { DraftApplication } from "../../shared-steps/load-draft-business-application"
import type { BusinessApplicationUpdate } from "../../shared-steps/update-business-application"

export type ApplicationChanges = {
  country_code?: string
  province_code?: string | null
  fields?: ApplicationFields
}

// A new country or state can ask for different documents; uploads it doesn't ask for go.
export const planBusinessApplicationUpdateStep = createStep(
  "plan-business-application-update",
  async (input: { application: DraftApplication; changes: ApplicationChanges }, { container }) => {
    const { application, changes } = input
    const country_code = changes.country_code ? normalizeCountryCode(changes.country_code) : application.country_code
    const province_code =
      changes.province_code === undefined
        ? changes.country_code && changes.country_code !== application.country_code
          ? null
          : application.province_code
        : changes.province_code
          ? normalizeProvinceCode(changes.province_code)
          : null
    const requirements = await loadApplicantRequirements(container, { country_code, province_code })
    const wanted = new Set(requirements.map((requirement) => requirement.code))
    const dropped = application.documents.filter((document) => !wanted.has(document.requirement_code))
    const update: BusinessApplicationUpdate = {
      id: application.id,
      country_code,
      province_code,
      ...(changes.fields ? { fields: toApplicationFields(changes.fields) } : {}),
    }
    return new StepResponse({
      update,
      drop_document_ids: dropped.map((document) => document.id),
      drop_file_ids: dropped.map((document) => document.file_id),
    })
  }
)
