import type { StoreApiComponents } from "@waylo-commerce/types"

export type ApplicationFields = StoreApiComponents["schemas"]["BusinessApplicationFields"]
export type ApplicationFieldKey = keyof ApplicationFields

export const APPLICATION_FIELD_KEYS = [
  "company_name",
  "tax_id",
  "license_number",
  "license_expires_on",
  "address_1",
  "address_2",
  "city",
  "province",
  "postal_code",
  "phone",
  "contact_first_name",
  "contact_last_name",
] as const satisfies readonly ApplicationFieldKey[]

export const REQUIRED_FIELDS = [
  "company_name",
  "address_1",
  "city",
  "postal_code",
  "contact_first_name",
  "contact_last_name",
] as const satisfies readonly ApplicationFieldKey[]

export const FIELD_LABELS: Record<ApplicationFieldKey, string> = {
  company_name: "Company name",
  tax_id: "Tax ID",
  license_number: "License number",
  license_expires_on: "License expiry",
  address_1: "Address",
  address_2: "Address line 2",
  city: "City",
  province: "State or province",
  postal_code: "Postal code",
  phone: "Phone",
  contact_first_name: "First name",
  contact_last_name: "Last name",
}

const isFieldKey = (key: string): key is ApplicationFieldKey =>
  (APPLICATION_FIELD_KEYS as readonly string[]).includes(key)

// The stored json column, keeping only known keys with text values.
export function toApplicationFields(value: unknown): ApplicationFields {
  if (!value || typeof value !== "object") {
    return {}
  }
  const fields: ApplicationFields = {}
  for (const [key, entry] of Object.entries(value)) {
    if (isFieldKey(key) && typeof entry === "string" && entry.trim()) {
      fields[key] = entry.trim()
    }
  }
  return fields
}

// What a document says only fills fields the applicant hasn't filled; their own entries always win.
export function fillEmptyFields(current: ApplicationFields, parsed: ApplicationFields): ApplicationFields {
  const filled: ApplicationFields = { ...current }
  for (const key of APPLICATION_FIELD_KEYS) {
    const value = parsed[key]
    if (value && !filled[key]) {
      filled[key] = value
    }
  }
  return filled
}
