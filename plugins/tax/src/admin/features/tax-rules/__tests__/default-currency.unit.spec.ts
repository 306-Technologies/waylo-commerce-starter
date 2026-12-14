import { pickDefaultCurrency } from "../default-currency"

const store = [
  { code: "cad", is_default: false },
  { code: "usd", is_default: false },
  { code: "eur", is_default: true },
]
const regions = [
  { currency_code: "cad", countries: ["ca"] },
  { currency_code: "usd", countries: ["us", "pr"] },
]

describe("pickDefaultCurrency", () => {
  it("uses the currency of the region selling to the tax region's country", () => {
    expect(pickDefaultCurrency("US", regions, store)).toBe("usd")
    expect(pickDefaultCurrency("ca", regions, store)).toBe("cad")
  })

  it("falls back to the store's default currency when no region sells there", () => {
    expect(pickDefaultCurrency("de", regions, store)).toBe("eur")
    expect(pickDefaultCurrency(null, regions, store)).toBe("eur")
  })

  it("ignores a region currency the store doesn't support", () => {
    expect(pickDefaultCurrency("gb", [{ currency_code: "gbp", countries: ["gb"] }], store)).toBe("eur")
  })

  it("takes the first store currency when none is marked default", () => {
    expect(pickDefaultCurrency("de", [], [{ code: "cad", is_default: false }])).toBe("cad")
    expect(pickDefaultCurrency("de", [], [])).toBe("")
  })
})
