import { z } from "@medusajs/framework/zod"
import type { StoreApiComponents } from "@waylo-commerce/types"
import { ORDER_SCHEDULE_FREQUENCIES } from "../../modules/order-schedule/types"

export const OrderScheduleFrequencySchema = z.enum(ORDER_SCHEDULE_FREQUENCIES)

export const CreateOrderScheduleSchema = z.strictObject({
  cart_id: z.string().min(1),
  name: z.string().trim().min(1).max(120),
  frequency: OrderScheduleFrequencySchema,
  next_run_at: z.iso.datetime({ offset: true }),
  ends_at: z.iso.datetime({ offset: true }).nullish(),
}) satisfies z.ZodType<StoreApiComponents["schemas"]["CreateOrderSchedule"]>

export type CreateOrderSchedule = z.infer<typeof CreateOrderScheduleSchema>
