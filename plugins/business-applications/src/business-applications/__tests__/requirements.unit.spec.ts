import { mergeRequirements, type RequirementFields } from "../requirements"

const doc = (code: string, name: string, overrides: Partial<RequirementFields> = {}): RequirementFields => ({
  code,
  name,
  needs_back: false,
  is_required: true,
  ...overrides,
})

const US = [doc("sales_tax_license", "Sales tax license"), doc("drivers_license", "Driver's license", { needs_back: true })]

describe("mergeRequirements", () => {
  it("gives a state with no rules of its own only the country's documents", () => {
    expect(mergeRequirements(US, []).map((requirement) => requirement.code)).toEqual([
      "drivers_license",
      "sales_tax_license",
    ])
  })

  it("adds a state's own documents to the country's", () => {
    const indiana = [doc("tobacco_license", "Tobacco license")]

    expect(mergeRequirements(US, indiana).map((requirement) => requirement.code)).toEqual([
      "drivers_license",
      "sales_tax_license",
      "tobacco_license",
    ])
  })

  it("replaces a country document with the state's one of the same code", () => {
    const state = [doc("sales_tax_license", "State reseller certificate", { is_required: false })]

    expect(mergeRequirements(US, state)).toEqual([
      doc("drivers_license", "Driver's license", { needs_back: true }),
      doc("sales_tax_license", "State reseller certificate", { is_required: false }),
    ])
  })

  it("lists required documents before optional ones, each by name", () => {
    const merged = mergeRequirements(
      [doc("b", "Bravo", { is_required: false }), doc("a", "Alpha", { is_required: false })],
      [doc("c", "Charlie")]
    )

    expect(merged.map((requirement) => requirement.code)).toEqual(["c", "a", "b"])
  })

  it("is empty when the country has none", () => {
    expect(mergeRequirements([], [])).toEqual([])
  })
})
