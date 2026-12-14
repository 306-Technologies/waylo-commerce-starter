import { model } from "@medusajs/framework/utils"
import {
  ORDER_SCHEDULE_FREQUENCIES,
  ORDER_SCHEDULE_STATUSES,
  type OrderScheduleAddress,
  type OrderScheduleItem,
} from "../types"
import OrderScheduleRun from "./order-schedule-run"

// A snapshot of the cart it was made from. `starts_at` anchors the dates, so a monthly schedule that started on the
// 31st goes back to the 31st after a short month.
const OrderSchedule = model
  .define("order_schedule", {
    id: model.id({ prefix: "osch" }).primaryKey(),
    customer_id: model.text(),
    company_id: model.text().nullable(),
    name: model.text(),
    region_id: model.text(),
    sales_channel_id: model.text(),
    currency_code: model.text(),
    items: model.json<OrderScheduleItem[]>(),
    shipping_address: model.json<OrderScheduleAddress>().nullable(),
    billing_address: model.json<OrderScheduleAddress>().nullable(),
    shipping_option_id: model.text().nullable(),
    frequency: model.enum([...ORDER_SCHEDULE_FREQUENCIES]),
    starts_at: model.dateTime(),
    next_run_at: model.dateTime().nullable(),
    ends_at: model.dateTime().nullable(),
    status: model.enum([...ORDER_SCHEDULE_STATUSES]).default("active"),
    last_run_at: model.dateTime().nullable(),
    runs: model.hasMany(() => OrderScheduleRun, { mappedBy: "schedule" }),
  })
  .indexes([
    { on: ["status", "next_run_at"], where: "deleted_at IS NULL" },
    { on: ["customer_id"], where: "deleted_at IS NULL" },
    { on: ["company_id"], where: "deleted_at IS NULL" },
  ])

export default OrderSchedule
