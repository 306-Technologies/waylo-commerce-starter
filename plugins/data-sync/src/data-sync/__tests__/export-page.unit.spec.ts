import { MedusaError } from "@medusajs/framework/utils"
import {
  assemblePage,
  decodeCursor,
  encodeCursor,
  type ExportCursor,
  type ExportKeyRow,
  exportFilters,
  pageKeys,
} from "../export-page"

type Condition = { [key: string]: unknown }

const compare = (value: string | Date, operators: object): boolean =>
  Object.entries(operators).every(([operator, bound]) => {
    const a = value instanceof Date ? value.getTime() : value
    const b = bound instanceof Date ? bound.getTime() : bound
    if (operator === "$gt") return a > b
    if (operator === "$gte") return a >= b
    if (operator === "$lt") return a < b
    throw new Error(`unexpected operator ${operator}`)
  })

const matches = (row: { id: string; updated_at: Date }, condition: Condition): boolean =>
  Object.entries(condition).every(([key, value]) => {
    if (key === "$and" && Array.isArray(value)) return value.every((part: Condition) => matches(row, part))
    if (key === "$or" && Array.isArray(value)) return value.some((part: Condition) => matches(row, part))
    if ((key === "id" || key === "updated_at") && value && typeof value === "object") return compare(row[key], value)
    throw new Error(`unexpected filter ${key}`)
  })

// Stands in for the database: filter, then order by updated_at (to the microsecond, kept as an offset) and id.
const fetchPage = (
  rows: { id: string; updated_at: Date; micros: number; deleted_at: Date | null }[],
  cursor: ExportCursor | null,
  updatedAfter: Date | null,
  take: number,
): ExportKeyRow[] =>
  rows
    .filter((row) => matches(row, exportFilters(cursor, updatedAfter)))
    .sort((a, b) => a.updated_at.getTime() - b.updated_at.getTime() || a.micros - b.micros || a.id.localeCompare(b.id))
    .slice(0, take)

const walk = (rows: Parameters<typeof fetchPage>[0], limit: number, updatedAfter: Date | null = null) => {
  const seen: string[] = []
  let cursor: string | null = null
  for (let pages = 0; pages < 100; pages++) {
    const page = pageKeys(fetchPage(rows, cursor ? decodeCursor(cursor) : null, updatedAfter, limit + 1), limit)
    seen.push(...page.keys.map(({ id }) => id))
    if (!page.has_more) return { seen, pages: pages + 1 }
    cursor = page.next_cursor
  }
  throw new Error("export never finished")
}

const at = (ms: number) => new Date(Date.UTC(2026, 11, 1) + ms)

describe("export cursor", () => {
  it("round-trips the position", () => {
    const cursor = encodeCursor({ id: "prod_2", updated_at: "2026-12-01T10:00:00.123Z" })
    expect(cursor).toMatch(/^[A-Za-z0-9_-]+$/)
    expect(decodeCursor(cursor)).toEqual({ id: "prod_2", updated_at: new Date("2026-12-01T10:00:00.123Z") })
  })

  it.each([
    ["not base64 json", "%%%"],
    ["wrong shape", Buffer.from(JSON.stringify({ id: "prod_1" })).toString("base64url")],
    ["bad date", Buffer.from(JSON.stringify(["yesterday", "prod_1"])).toString("base64url")],
    ["empty id", Buffer.from(JSON.stringify(["2026-12-01T10:00:00.000Z", ""])).toString("base64url")],
  ])("refuses a cursor that is %s", (_, cursor) => {
    expect(() => decodeCursor(cursor)).toThrow(MedusaError)
    expect(() => decodeCursor(cursor)).toThrow("cursor is not one this export returned")
  })
})

describe("exportFilters", () => {
  it("has no conditions for a first full page", () => {
    expect(exportFilters(null, null)).toEqual({})
  })

  it("combines updated_after with the cursor position", () => {
    const after = at(0)
    expect(exportFilters({ id: "prod_1", updated_at: at(5) }, after)).toEqual({
      $and: [
        { updated_at: { $gt: after } },
        {
          $or: [
            { updated_at: { $gte: at(6) } },
            { updated_at: { $gte: at(5), $lt: at(6) }, id: { $gt: "prod_1" } },
          ],
        },
      ],
    })
  })
})

describe("paging", () => {
  const rows = Array.from({ length: 23 }, (_, index) => ({
    id: `row_${String(index).padStart(2, "0")}`,
    updated_at: at(Math.floor(index / 4)),
    micros: 0,
    deleted_at: index === 7 ? at(1) : null,
  }))

  it.each([1, 2, 4, 5, 22, 23, 100])("visits every row once with limit %i, even when timestamps tie", (limit) => {
    const { seen, pages } = walk(rows, limit)
    expect(seen).toEqual(rows.map(({ id }) => id))
    expect(pages).toBe(Math.max(1, Math.ceil(rows.length / limit)))
  })

  it("narrows to rows changed after updated_after", () => {
    expect(walk(rows, 3, at(4)).seen).toEqual(["row_20", "row_21", "row_22"])
  })

  it("keeps moving when stored timestamps have microseconds", () => {
    const tied = Array.from({ length: 6 }, (_, index) => ({ id: `row_${index}`, updated_at: at(1), micros: index, deleted_at: null }))
    expect(walk(tied, 2).pages).toBe(3)
  })

  it("only returns a cursor when there is more", () => {
    expect(pageKeys([{ id: "a", updated_at: at(0), deleted_at: null }], 1)).toEqual({
      keys: [{ id: "a", updated_at: at(0), deleted_at: null }],
      has_more: false,
      next_cursor: null,
    })
  })
})

describe("assemblePage", () => {
  it("keeps key order, turns deleted rows into tombstones and drops rows gone since", () => {
    const keys: ExportKeyRow[] = [
      { id: "b", updated_at: at(0), deleted_at: null },
      { id: "a", updated_at: at(1), deleted_at: at(1) },
      { id: "c", updated_at: at(2), deleted_at: null },
      { id: "d", updated_at: at(3), deleted_at: null },
    ]
    expect(assemblePage(keys, [{ id: "d" }, { id: "b" }])).toEqual([
      { id: "b" },
      { id: "a", deleted: true, deleted_at: at(1).toISOString(), updated_at: at(1).toISOString() },
      { id: "d" },
    ])
  })
})
