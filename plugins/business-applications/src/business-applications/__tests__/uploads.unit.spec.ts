import { createDocumentParser, mockDocumentParser } from "../document-parser"
import { documentUploadProblem } from "../uploads"

const requirements = [
  { code: "drivers_license", name: "Driver's license", needs_back: true, is_required: true },
  { code: "sales_tax_license", name: "Sales tax license", needs_back: false, is_required: true },
]

describe("documentUploadProblem", () => {
  it("accepts a side the document has, in an accepted format", () => {
    expect(documentUploadProblem(requirements, { requirement_code: "drivers_license", side: "back", mime_type: "image/jpeg" })).toBeNull()
  })

  it("refuses documents the application doesn't ask for, a back that isn't needed, and other formats", () => {
    expect(documentUploadProblem(requirements, { requirement_code: "passport", side: "front", mime_type: "image/png" })).toMatch(
      "doesn't ask for"
    )
    expect(documentUploadProblem(requirements, { requirement_code: "sales_tax_license", side: "back", mime_type: "image/png" })).toBe(
      "Sales tax license only needs the front"
    )
    expect(documentUploadProblem(requirements, { requirement_code: "sales_tax_license", side: "front", mime_type: "text/html" })).toMatch(
      "Upload a JPEG"
    )
  })
})

describe("createDocumentParser", () => {
  const input = { requirement_code: "sales_tax_license", side: "front" as const, mime_type: "image/jpeg", content: Buffer.from("") }

  it("reads nothing unless the mock is turned on", async () => {
    await expect(createDocumentParser({}).parse(input)).resolves.toEqual({})
  })

  it("uses the mock when asked", async () => {
    await expect(createDocumentParser({ BUSINESS_APPLICATIONS_DOCUMENT_PARSER: "mock" }).parse(input)).resolves.toMatchObject({
      tax_id: "35-1234567",
    })
  })

  it("reads names from a driver's license front and nothing from its back", async () => {
    await expect(mockDocumentParser.parse({ ...input, requirement_code: "drivers_license" })).resolves.toEqual({
      contact_first_name: "Jordan",
      contact_last_name: "Lee",
    })
    await expect(mockDocumentParser.parse({ ...input, requirement_code: "drivers_license", side: "back" })).resolves.toEqual({})
  })
})
