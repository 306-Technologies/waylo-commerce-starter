import { z } from "@medusajs/framework/zod"
import type { StoreApiComponents } from "@waylo-commerce/types"
import { OrderScheduleFrequencySchema } from "./create-order-schedule.schema"

export const UpdateOrderScheduleSchema = z.strictObject({
  name: z.string().trim().min(1).max(120).optional(),
  frequency: OrderScheduleFrequencySchema.optional(),
  next_run_at: z.iso.datetime({ offset: true }).optional(),
  ends_at: z.iso.datetime({ offset: true }).nullable().optional(),
}) satisfies z.ZodType<StoreApiComponents["schemas"]["UpdateOrderSchedule"]>

export type UpdateOrderSchedule = z.infer<typeof UpdateOrderScheduleSchema>
