import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { encodeCursor } from "../../../data-sync/export-page"
import { readExportPage } from "../export"

const customer = {
  id: "cus_1",
  created_at: new Date("2026-12-01T09:00:00.000Z"),
  updated_at: new Date("2026-12-01T10:00:00.000Z"),
  email: "buyer@example.com",
  first_name: "Sam",
  last_name: "Park",
  company_name: null,
  phone: null,
  has_account: true,
  metadata: null,
  groups: [{ id: "cusgroup_1" }],
  addresses: [],
}

const setup = (keys: { id: string; updated_at: Date; deleted_at: Date | null }[]) => {
  const graph = jest.fn(async ({ withDeleted }: { withDeleted?: boolean }) => ({ data: withDeleted ? keys : [customer] }))
  const container = {
    resolve: (key: string) => {
      if (key !== ContainerRegistrationKeys.QUERY) throw new Error(`unexpected ${key}`)
      return { graph }
    },
  } as unknown as MedusaContainer
  return { graph, container }
}

describe("readExportPage", () => {
  it("is 404 for an entity it doesn't export", async () => {
    const { container, graph } = setup([])
    await expect(readExportPage(container, "invoices", { limit: 10 })).rejects.toMatchObject({ type: "not_found" })
    expect(graph).not.toHaveBeenCalled()
  })

  it("reads one more key than the limit, deleted rows included, and loads only live rows", async () => {
    const deletedAt = new Date("2026-12-01T11:00:00.000Z")
    const { container, graph } = setup([
      { id: "cus_1", updated_at: customer.updated_at, deleted_at: null },
      { id: "cus_0", updated_at: deletedAt, deleted_at: deletedAt },
      { id: "cus_2", updated_at: deletedAt, deleted_at: null },
    ])
    const page = await readExportPage(container, "customers", { limit: 2 })

    expect(graph).toHaveBeenNthCalledWith(1, {
      entity: "customer",
      fields: ["id", "updated_at", "deleted_at"],
      filters: {},
      pagination: { take: 3, order: { updated_at: "ASC", id: "ASC" } },
      withDeleted: true,
    })
    expect(graph).toHaveBeenNthCalledWith(2, expect.objectContaining({ entity: "customer", filters: { id: ["cus_1"] } }))
    expect(page).toEqual({
      entity: "customers",
      items: [
        expect.objectContaining({ id: "cus_1", deleted: false, group_ids: ["cusgroup_1"], updated_at: "2026-12-01T10:00:00.000Z" }),
        { id: "cus_0", deleted: true, deleted_at: deletedAt.toISOString(), updated_at: deletedAt.toISOString() },
      ],
      limit: 2,
      next_cursor: encodeCursor({ id: "cus_0", updated_at: deletedAt }),
      has_more: true,
    })
  })

  it("is 400 for a cursor it didn't return", async () => {
    const { container } = setup([])
    await expect(readExportPage(container, "customers", { limit: 10, cursor: "nope" })).rejects.toMatchObject({
      type: "invalid_data",
    })
  })
})
