import { missingForSubmission } from "../submission"

const requirements = [
  { code: "drivers_license", name: "Driver's license", needs_back: true, is_required: true },
  { code: "sales_tax_license", name: "Sales tax license", needs_back: false, is_required: true },
  { code: "resale_certificate", name: "Resale certificate", needs_back: false, is_required: false },
]

const complete = {
  company_name: "Northwind",
  address_1: "200 Market St",
  city: "Indianapolis",
  postal_code: "46204",
  contact_first_name: "Jordan",
  contact_last_name: "Lee",
}

describe("missingForSubmission", () => {
  it("passes with every required side, the required fields and a signature", () => {
    expect(
      missingForSubmission({
        requirements,
        documents: [
          { requirement_code: "drivers_license", side: "front" },
          { requirement_code: "drivers_license", side: "back" },
          { requirement_code: "sales_tax_license", side: "front" },
        ],
        fields: complete,
        signed: true,
      })
    ).toEqual([])
  })

  it("names missing sides, missing fields and the signature", () => {
    expect(
      missingForSubmission({
        requirements,
        documents: [{ requirement_code: "drivers_license", side: "front" }],
        fields: { ...complete, city: undefined },
        signed: false,
      })
    ).toEqual([
      "Upload the back of your Driver's license",
      "Upload your Sales tax license",
      "Enter the city",
      "Sign the application",
    ])
  })

  it("doesn't ask for optional documents", () => {
    const problems = missingForSubmission({ requirements, documents: [], fields: complete, signed: true })

    expect(problems.some((problem) => problem.includes("Resale"))).toBe(false)
  })
})
