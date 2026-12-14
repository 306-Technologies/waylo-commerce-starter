import type { ApplicationFields } from "./fields"

export type ParseDocumentInput = {
  requirement_code: string
  side: "front" | "back"
  mime_type: string
  content: Buffer
}

// Waylo AI reads a document photo and returns the application fields it found. Never throws: a document it can't
// read fills nothing, and the applicant types the fields.
export interface DocumentParser {
  parse(input: ParseDocumentInput): Promise<ApplicationFields>
}

const noParser: DocumentParser = {
  parse: async () => ({}),
}

// Stands in for Waylo AI until its document client is available, with the fields each kind of document carries.
export const mockDocumentParser: DocumentParser = {
  parse: async ({ requirement_code, side }) => {
    if (side === "back") {
      return {}
    }
    if (requirement_code.includes("driver") || requirement_code.includes("id_card")) {
      return { contact_first_name: "Jordan", contact_last_name: "Lee" }
    }
    if (requirement_code.includes("tax")) {
      return {
        company_name: "Northwind Supply LLC",
        tax_id: "35-1234567",
        address_1: "200 Market St",
        city: "Indianapolis",
        province: "IN",
        postal_code: "46204",
      }
    }
    if (requirement_code.includes("license") || requirement_code.includes("permit")) {
      return { company_name: "Northwind Supply LLC", license_number: "LIC-2026-0042", license_expires_on: "2027-06-30" }
    }
    return {}
  },
}

// `mock` turns on the stand-in for development and demos. Unset, nothing is read, so no invented details ever reach
// a real application. Swap in the Waylo AI client here when it exists.
export function createDocumentParser(env: Record<string, string | undefined> = process.env): DocumentParser {
  return env.BUSINESS_APPLICATIONS_DOCUMENT_PARSER === "mock" ? mockDocumentParser : noParser
}
