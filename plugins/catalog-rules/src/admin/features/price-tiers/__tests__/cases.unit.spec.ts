import { casesToUnits, fitsCases, unitsToCases } from "../cases"

describe("tier quantities in cases", () => {
  it("converts whole cases to units and back", () => {
    expect(casesToUnits("3", 24)).toBe("72")
    expect(unitsToCases("72", 24)).toBe("3")
    expect(casesToUnits("", 24)).toBe("")
  })

  it("keeps what isn't a whole number so validation reports it", () => {
    expect(casesToUnits("1.5", 24)).toBe("1.5")
    expect(unitsToCases("50", 24)).toBe("")
  })

  it("opens in cases only when every quantity is a whole number of cases", () => {
    expect(fitsCases(["24", "72", ""], 24)).toBe(true)
    expect(fitsCases(["24", "50"], 24)).toBe(false)
  })
})
