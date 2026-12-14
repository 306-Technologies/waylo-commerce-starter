import { getFormattedCountry } from "@medusajs/dashboard/lib"
import type { BusinessApplication, BusinessApplicationFields, BusinessApplicationStatus } from "./types"

type StatusColor = "green" | "orange" | "red" | "grey"

export const APPLICATION_STATUSES = ["submitted", "approved", "rejected", "draft"] as const satisfies readonly BusinessApplicationStatus[]

export const APPLICATION_STATUS: Record<BusinessApplicationStatus, { label: string; color: StatusColor }> = {
  draft: { label: "Draft", color: "grey" },
  submitted: { label: "Submitted", color: "orange" },
  approved: { label: "Approved", color: "green" },
  rejected: { label: "Rejected", color: "red" },
}

export const isApplicationStatus = (value: string): value is BusinessApplicationStatus =>
  (APPLICATION_STATUSES as readonly string[]).includes(value)

export const FIELD_ROWS: { key: keyof BusinessApplicationFields; label: string }[] = [
  { key: "company_name", label: "Company name" },
  { key: "tax_id", label: "Tax ID" },
  { key: "license_number", label: "License number" },
  { key: "license_expires_on", label: "License expiry" },
  { key: "contact_first_name", label: "First name" },
  { key: "contact_last_name", label: "Last name" },
  { key: "phone", label: "Phone" },
  { key: "address_1", label: "Address" },
  { key: "address_2", label: "Address line 2" },
  { key: "city", label: "City" },
  { key: "province", label: "State or province" },
  { key: "postal_code", label: "Postal code" },
]

export const applicationName = (application: BusinessApplication): string =>
  application.fields.company_name || application.email

export const applicationLocation = (application: Pick<BusinessApplication, "country_code" | "province_code">): string =>
  [getFormattedCountry(application.country_code), application.province_code?.toUpperCase()].filter(Boolean).join(", ")

const backendUrl = (import.meta.env.VITE_BACKEND_URL || "").replace(/\/$/, "")

// Served by the backend to signed-in admins only; the admin's session cookie goes with it.
export const documentFileUrl = (applicationId: string, documentId: string): string =>
  `${backendUrl}/admin/business-applications/${encodeURIComponent(applicationId)}/documents/${encodeURIComponent(documentId)}/file`

export const signatureUrl = (applicationId: string): string =>
  `${backendUrl}/admin/business-applications/${encodeURIComponent(applicationId)}/signature`
