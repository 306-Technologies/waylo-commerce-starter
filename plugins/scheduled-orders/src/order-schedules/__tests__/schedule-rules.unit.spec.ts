import { assertScheduleDates, planStatusChange, type ScheduleState } from "../schedule-rules"

const now = new Date("2027-03-10T12:00:00.000Z")

const schedule = (overrides: Partial<ScheduleState>): ScheduleState => ({
  status: "active",
  frequency: "monthly",
  starts_at: "2027-01-31T08:00:00.000Z",
  next_run_at: "2027-03-31T08:00:00.000Z",
  ends_at: null,
  ...overrides,
})

describe("assertScheduleDates", () => {
  it("accepts a future run with no end or a later end", () => {
    expect(() => assertScheduleDates({ next_run_at: "2027-03-11T08:00:00.000Z", ends_at: null }, now)).not.toThrow()
    expect(() =>
      assertScheduleDates({ next_run_at: "2027-03-11T08:00:00.000Z", ends_at: "2027-03-11T08:00:00.000Z" }, now)
    ).not.toThrow()
  })

  it("refuses a past run and an end before the run", () => {
    expect(() => assertScheduleDates({ next_run_at: "2027-03-10T11:00:00.000Z", ends_at: null }, now)).toThrow(
      "The next run must be in the future"
    )
    expect(() =>
      assertScheduleDates({ next_run_at: "2027-03-11T08:00:00.000Z", ends_at: "2027-03-11T07:00:00.000Z" }, now)
    ).toThrow("The end date can't be before the next run")
  })
})

describe("planStatusChange", () => {
  it("pauses an active schedule and keeps its date", () => {
    expect(planStatusChange(schedule({}), "pause", now)).toEqual({
      status: "paused",
      next_run_at: "2027-03-31T08:00:00.000Z",
    })
    expect(() => planStatusChange(schedule({ status: "paused" }), "pause", now)).toThrow(
      "Only an active schedule can be paused"
    )
  })

  it("resumes at the stored date while it is still ahead", () => {
    expect(planStatusChange(schedule({ status: "paused" }), "resume", now)).toEqual({
      status: "active",
      next_run_at: "2027-03-31T08:00:00.000Z",
    })
  })

  it("skips dates that passed while paused", () => {
    const paused = schedule({ status: "paused", next_run_at: "2027-02-28T08:00:00.000Z" })
    expect(planStatusChange(paused, "resume", now)).toEqual({
      status: "active",
      next_run_at: "2027-03-31T08:00:00.000Z",
    })
  })

  it("completes a resumed schedule with no date left", () => {
    const once = schedule({ status: "paused", frequency: "once", next_run_at: "2027-01-31T08:00:00.000Z" })
    expect(planStatusChange(once, "resume", now)).toEqual({ status: "completed", next_run_at: null })
  })

  it("cancels an active or paused schedule, and nothing final", () => {
    expect(planStatusChange(schedule({ status: "paused" }), "cancel", now)).toEqual({
      status: "canceled",
      next_run_at: null,
    })
    expect(() => planStatusChange(schedule({ status: "completed" }), "cancel", now)).toThrow(
      "A completed schedule can't be changed"
    )
    expect(() => planStatusChange(schedule({ status: "active" }), "resume", now)).toThrow(
      "Only a paused schedule can be resumed"
    )
  })
})
