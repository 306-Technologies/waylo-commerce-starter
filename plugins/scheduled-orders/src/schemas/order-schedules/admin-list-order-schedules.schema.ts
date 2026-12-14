import { z } from "@medusajs/framework/zod"
import { createFindParams } from "@medusajs/medusa/api/utils/validators"
import { ORDER_SCHEDULE_STATUSES } from "../../modules/order-schedule/types"

const OrderScheduleStatusSchema = z.enum(ORDER_SCHEDULE_STATUSES)

export const AdminListOrderSchedulesQuerySchema = createFindParams({ limit: 20, offset: 0 })
  .omit({ fields: true, with_deleted: true })
  .extend({
    status: z.union([OrderScheduleStatusSchema, z.array(OrderScheduleStatusSchema)]).optional(),
    customer_id: z.string().min(1).optional(),
    company_id: z.string().min(1).optional(),
  })

export type AdminListOrderSchedulesQuery = z.infer<typeof AdminListOrderSchedulesQuerySchema>
