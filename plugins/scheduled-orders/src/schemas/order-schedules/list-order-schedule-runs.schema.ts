import type { z } from "@medusajs/framework/zod"
import { createFindParams } from "@medusajs/medusa/api/utils/validators"

export const ListOrderScheduleRunsQuerySchema = createFindParams({ limit: 20, offset: 0 }).omit({
  fields: true,
  order: true,
  with_deleted: true,
})

export type ListOrderScheduleRunsQuery = z.infer<typeof ListOrderScheduleRunsQuerySchema>
