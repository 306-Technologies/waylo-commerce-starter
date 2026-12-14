import { addMonths, nextRunAt, type ScheduleDates } from "../next-run"

const at = (iso: string) => new Date(iso)

const schedule = (overrides: Partial<ScheduleDates>): ScheduleDates => ({
  frequency: "monthly",
  starts_at: "2027-01-31T08:00:00.000Z",
  ends_at: null,
  ...overrides,
})

describe("addMonths", () => {
  it("keeps the day and time of day", () => {
    expect(addMonths(at("2027-01-15T08:30:00.000Z"), 1).toISOString()).toBe("2027-02-15T08:30:00.000Z")
  })

  it("falls back to the month's last day, leap years included", () => {
    expect(addMonths(at("2027-01-31T08:00:00.000Z"), 1).toISOString()).toBe("2027-02-28T08:00:00.000Z")
    expect(addMonths(at("2028-01-31T08:00:00.000Z"), 1).toISOString()).toBe("2028-02-29T08:00:00.000Z")
    expect(addMonths(at("2027-03-31T08:00:00.000Z"), 1).toISOString()).toBe("2027-04-30T08:00:00.000Z")
  })

  it("rolls over the year", () => {
    expect(addMonths(at("2027-11-30T08:00:00.000Z"), 3).toISOString()).toBe("2028-02-29T08:00:00.000Z")
  })
})

describe("nextRunAt", () => {
  it("returns the start while it is still ahead", () => {
    expect(nextRunAt(schedule({}), at("2027-01-01T00:00:00.000Z"))?.toISOString()).toBe("2027-01-31T08:00:00.000Z")
  })

  it("goes back to the 31st after a short month instead of drifting", () => {
    const monthly = schedule({})
    const feb = nextRunAt(monthly, at("2027-01-31T08:00:00.000Z"))
    expect(feb?.toISOString()).toBe("2027-02-28T08:00:00.000Z")
    expect(nextRunAt(monthly, feb ?? at("2027-02-28T08:00:00.000Z"))?.toISOString()).toBe("2027-03-31T08:00:00.000Z")
  })

  it("counts quarters from the start", () => {
    const quarterly = schedule({ frequency: "quarterly", starts_at: "2027-08-31T08:00:00.000Z" })
    expect(nextRunAt(quarterly, at("2027-08-31T08:00:00.000Z"))?.toISOString()).toBe("2027-11-30T08:00:00.000Z")
    expect(nextRunAt(quarterly, at("2027-11-30T08:00:00.000Z"))?.toISOString()).toBe("2028-02-29T08:00:00.000Z")
  })

  it("adds whole weeks", () => {
    const start = "2027-01-04T08:00:00.000Z"
    expect(nextRunAt(schedule({ frequency: "weekly", starts_at: start }), at(start))?.toISOString()).toBe(
      "2027-01-11T08:00:00.000Z"
    )
    expect(nextRunAt(schedule({ frequency: "every_2_weeks", starts_at: start }), at(start))?.toISOString()).toBe(
      "2027-01-18T08:00:00.000Z"
    )
  })

  it("skips dates that passed while nothing ran, without placing them", () => {
    const weekly = schedule({ frequency: "weekly", starts_at: "2027-01-04T08:00:00.000Z" })
    expect(nextRunAt(weekly, at("2027-03-02T12:00:00.000Z"))?.toISOString()).toBe("2027-03-08T08:00:00.000Z")
    expect(nextRunAt(schedule({}), at("2027-06-15T00:00:00.000Z"))?.toISOString()).toBe("2027-06-30T08:00:00.000Z")
  })

  it("has no date after a once schedule ran", () => {
    const once = schedule({ frequency: "once" })
    expect(nextRunAt(once, at("2027-01-01T00:00:00.000Z"))?.toISOString()).toBe("2027-01-31T08:00:00.000Z")
    expect(nextRunAt(once, at("2027-01-31T08:00:00.000Z"))).toBeNull()
  })

  it("stops at the end date, which may be the last run", () => {
    const ending = schedule({ ends_at: "2027-03-31T08:00:00.000Z" })
    expect(nextRunAt(ending, at("2027-02-28T08:00:00.000Z"))?.toISOString()).toBe("2027-03-31T08:00:00.000Z")
    expect(nextRunAt(ending, at("2027-03-31T08:00:00.000Z"))).toBeNull()
  })
})
