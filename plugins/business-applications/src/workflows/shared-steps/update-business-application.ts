import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import type { ApplicationFields } from "../../business-applications/fields"
import { documentService } from "./document-service"

export type BusinessApplicationUpdate = {
  id: string
  status?: "draft" | "submitted" | "approved" | "rejected"
  country_code?: string
  province_code?: string | null
  fields?: ApplicationFields
  signer_name?: string
  signature_file_id?: string
  signed_at?: Date
  signed_ip?: string | null
  submitted_at?: Date
  reviewed_at?: Date
  reviewed_by?: string
  rejection_reason?: string | null
  company_id?: string
}

// Restores exactly the columns it changed when a later step fails.
export const updateBusinessApplicationStep = createStep(
  "update-business-application",
  async (update: BusinessApplicationUpdate, { container }) => {
    const service = documentService(container)
    const [previous] = await service.listBusinessApplications({ id: update.id })
    await service.updateBusinessApplications(update)
    const changed = new Set(Object.keys(update))
    const restore = previous
      ? { ...Object.fromEntries(Object.entries(previous).filter(([key]) => changed.has(key))), id: update.id }
      : null
    return new StepResponse({ id: update.id }, restore)
  },
  async (restore, { container }) => {
    if (!restore) {
      return
    }
    await documentService(container).updateBusinessApplications(restore)
  }
)
