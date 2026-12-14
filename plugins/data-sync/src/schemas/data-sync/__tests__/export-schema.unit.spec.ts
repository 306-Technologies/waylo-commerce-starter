import { ExportQuerySchema } from "../export.schema"

describe("ExportQuerySchema", () => {
  it("defaults the limit and reads updated_after as a date", () => {
    expect(ExportQuerySchema.parse({ updated_after: "2026-12-01T10:00:00+02:00" })).toEqual({
      updated_after: new Date("2026-12-01T08:00:00.000Z"),
      limit: 100,
    })
  })

  it.each([
    [{ limit: "501" }],
    [{ limit: "0" }],
    [{ updated_after: "yesterday" }],
    [{ updated_after: "2026-12-01T10:00:00" }],
    [{ cursor: "" }],
    [{ offset: "10" }],
  ])("refuses %j", (query) => {
    expect(ExportQuerySchema.safeParse(query).success).toBe(false)
  })
})
