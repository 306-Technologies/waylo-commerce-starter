import { advanceSchedule, runOutcome } from "../run-outcome"

describe("runOutcome", () => {
  it("fails a run whose cart couldn't be built", () => {
    expect(runOutcome({ cart_id: null, reason_code: "insufficient_inventory" }, undefined)).toEqual({
      status: "failed",
      cart_id: null,
      order_id: null,
      reason_code: "insufficient_inventory",
    })
  })

  it("places the order when checkout went through", () => {
    expect(
      runOutcome({ cart_id: "cart_1", reason_code: null }, { status: "placed", order_id: "order_1", reason_code: null })
    ).toEqual({ status: "placed", cart_id: "cart_1", order_id: "order_1", reason_code: null })
  })

  it("keeps the cart for the buyer when checkout was refused", () => {
    expect(
      runOutcome(
        { cart_id: "cart_1", reason_code: null },
        { status: "needs_checkout", order_id: null, reason_code: "net_terms_required" }
      )
    ).toEqual({ status: "needs_checkout", cart_id: "cart_1", order_id: null, reason_code: "net_terms_required" })
  })
})

describe("advanceSchedule", () => {
  const monthly = { frequency: "monthly" as const, starts_at: "2027-01-31T08:00:00.000Z", ends_at: null }

  it("moves to the next date after the run", () => {
    expect(advanceSchedule(monthly, "2027-01-31T08:00:00.000Z", "2027-01-31T08:03:00.000Z")).toEqual({
      status: "active",
      next_run_at: "2027-02-28T08:00:00.000Z",
      last_run_at: "2027-01-31T08:03:00.000Z",
    })
  })

  it("skips dates missed while nothing ran", () => {
    expect(advanceSchedule(monthly, "2027-01-31T08:00:00.000Z", "2027-04-02T10:00:00.000Z").next_run_at).toBe(
      "2027-04-30T08:00:00.000Z"
    )
  })

  it("completes a once schedule and one past its end date", () => {
    const once = { ...monthly, frequency: "once" as const }
    expect(advanceSchedule(once, "2027-01-31T08:00:00.000Z", "2027-01-31T08:01:00.000Z")).toMatchObject({
      status: "completed",
      next_run_at: null,
    })
    const ending = { ...monthly, ends_at: "2027-02-15T00:00:00.000Z" }
    expect(advanceSchedule(ending, "2027-01-31T08:00:00.000Z", "2027-01-31T08:01:00.000Z").status).toBe("completed")
  })
})
