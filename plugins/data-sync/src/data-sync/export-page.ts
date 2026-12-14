import { MedusaError } from "@medusajs/framework/utils"
import type { AdminApiComponents } from "@waylo-commerce/types"

export type ExportTombstone = AdminApiComponents["schemas"]["DataSyncExportTombstone"]

export type ExportCursor = { updated_at: Date; id: string }

export type ExportKeyRow = { id: string; updated_at: Date | string; deleted_at: Date | string | null }

export type ExportFilters = { $and?: object[] }

export const iso = (value: Date | string): string => new Date(value).toISOString()

export const isoOrNull = (value: Date | string | null): string | null => (value === null ? null : iso(value))

export const encodeCursor = (row: { id: string; updated_at: Date | string }): string =>
  Buffer.from(JSON.stringify([iso(row.updated_at), row.id])).toString("base64url")

const invalidCursor = () => new MedusaError(MedusaError.Types.INVALID_DATA, "cursor is not one this export returned")

export function decodeCursor(cursor: string): ExportCursor {
  let parsed: unknown
  try {
    parsed = JSON.parse(Buffer.from(cursor, "base64url").toString("utf8"))
  } catch {
    throw invalidCursor()
  }
  if (!Array.isArray(parsed) || parsed.length !== 2) {
    throw invalidCursor()
  }
  const [at, id]: unknown[] = parsed
  const updatedAt = typeof at === "string" ? new Date(at) : null
  if (!updatedAt || Number.isNaN(updatedAt.getTime()) || typeof id !== "string" || !id) {
    throw invalidCursor()
  }
  return { updated_at: updatedAt, id }
}

// Rows are compared by the millisecond their updated_at falls in, the precision the cursor keeps, so a page always
// moves forward even if a stored timestamp has microseconds.
export function exportFilters(cursor: ExportCursor | null, updatedAfter: Date | null, scope?: object): ExportFilters {
  const conditions: object[] = scope ? [scope] : []
  if (updatedAfter) {
    conditions.push({ updated_at: { $gt: updatedAfter } })
  }
  if (cursor) {
    const next = new Date(cursor.updated_at.getTime() + 1)
    conditions.push({
      $or: [{ updated_at: { $gte: next } }, { updated_at: { $gte: cursor.updated_at, $lt: next }, id: { $gt: cursor.id } }],
    })
  }
  return conditions.length ? { $and: conditions } : {}
}

export const EXPORT_ORDER = { updated_at: "ASC", id: "ASC" } as const

export function pageKeys(
  rows: ExportKeyRow[],
  limit: number,
): { keys: ExportKeyRow[]; has_more: boolean; next_cursor: string | null } {
  const keys = rows.slice(0, limit)
  const last = keys[keys.length - 1]
  const has_more = rows.length > limit
  return { keys, has_more, next_cursor: has_more && last ? encodeCursor(last) : null }
}

export function assemblePage<Item extends { id: string }>(keys: ExportKeyRow[], live: Item[]): (Item | ExportTombstone)[] {
  const byId = new Map(live.map((item) => [item.id, item]))
  return keys.flatMap((key): (Item | ExportTombstone)[] => {
    if (key.deleted_at) {
      return [{ id: key.id, deleted: true, deleted_at: iso(key.deleted_at), updated_at: iso(key.updated_at) }]
    }
    const item = byId.get(key.id)
    return item ? [item] : []
  })
}
