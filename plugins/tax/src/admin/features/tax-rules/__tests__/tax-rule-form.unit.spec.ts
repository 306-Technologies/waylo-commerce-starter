import { TaxRuleFormSchema, toFormValues, type TaxRuleFormValues } from "../schemas/tax-rule-form.schema"
import type { TaxRule } from "../types"

const newRule = (values: Partial<TaxRuleFormValues>): TaxRuleFormValues => ({
  ...toFormValues(undefined, "usd"),
  name: "Beverage excise",
  code: "EXCISE-BEV",
  ...values,
})

const errorPaths = (values: TaxRuleFormValues): string[] => {
  const result = TaxRuleFormSchema.safeParse(values)
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join("."))
}

describe("TaxRuleFormSchema amounts", () => {
  it.each(["percentage", "flat", "per_unit", "volume", "per_measure"] as const)(
    "refuses a new %s rule with no amounts entered",
    (method) => {
      expect(errorPaths(newRule({ method }))).not.toEqual([])
    }
  )

  it("starts a new volume rule with one empty tier", () => {
    expect(toFormValues(undefined, "usd").volume_tiers).toEqual([{ min_quantity: "1", amount: "" }])
  })

  it("refuses volume tiers that are all 0", () => {
    const values = newRule({
      method: "volume",
      volume_tiers: [
        { min_quantity: "1", amount: "0" },
        { min_quantity: "10", amount: "0" },
      ],
    })
    expect(errorPaths(values)).toEqual(["volume_tiers"])
  })

  it("accepts a 0 tier below a tier above 0", () => {
    const values = newRule({
      method: "volume",
      volume_tiers: [
        { min_quantity: "1", amount: "0" },
        { min_quantity: "10", amount: "0.5" },
      ],
    })
    expect(errorPaths(values)).toEqual([])
  })

  it("keeps a saved rule's tiers when editing", () => {
    const rule: TaxRule = {
      id: "txrule_1",
      tax_region_id: "txreg_1",
      name: "Excise",
      code: "EX",
      method: "volume",
      rate: null,
      amount: null,
      currency_code: "usd",
      volume_tiers: [{ min_quantity: 5, amount: 1.25 }],
      measure: null,
      measure_quantity: null,
      applies_to: null,
      priority: 0,
      created_at: "2026-12-01T00:00:00.000Z",
      updated_at: "2026-12-01T00:00:00.000Z",
    }
    expect(toFormValues(rule, "usd").volume_tiers).toEqual([{ min_quantity: "5", amount: "1.25" }])
  })
})
