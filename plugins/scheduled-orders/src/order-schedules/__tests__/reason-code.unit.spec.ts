import { MedusaError } from "@medusajs/framework/utils"
import { reasonCode } from "../reason-code"

describe("reasonCode", () => {
  it("keeps the stable code of a refusal", () => {
    const error = new MedusaError(MedusaError.Types.NOT_ALLOWED, "Over the limit", "credit_limit_exceeded")
    expect(reasonCode(error, "checkout_refused")).toBe("credit_limit_exceeded")
  })

  it("falls back when there is no code, or it isn't a plain code", () => {
    expect(reasonCode(new MedusaError(MedusaError.Types.NOT_ALLOWED, "No"), "checkout_refused")).toBe("checkout_refused")
    expect(reasonCode(new Error("boom"), "checkout_refused")).toBe("checkout_refused")
    expect(reasonCode({ code: "Not A Code" }, "checkout_refused")).toBe("checkout_refused")
    expect(reasonCode("text", "cart_unavailable")).toBe("cart_unavailable")
  })
})
