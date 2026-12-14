import { model } from "@medusajs/framework/utils"
import { ORDER_SCHEDULE_RUN_STATUSES } from "../types"
import OrderSchedule from "./order-schedule"

// One row per date a schedule ran. The unique index is what stops a date from being placed twice.
const OrderScheduleRun = model
  .define("order_schedule_run", {
    id: model.id({ prefix: "oschrun" }).primaryKey(),
    scheduled_for: model.dateTime(),
    status: model.enum([...ORDER_SCHEDULE_RUN_STATUSES]).default("processing"),
    cart_id: model.text().nullable(),
    order_id: model.text().nullable(),
    reason_code: model.text().nullable(),
    schedule: model.belongsTo(() => OrderSchedule, { mappedBy: "runs" }),
  })
  .indexes([
    {
      name: "IDX_order_schedule_run_one_per_date",
      on: ["schedule_id", "scheduled_for"],
      unique: true,
      where: "deleted_at IS NULL",
    },
    { on: ["status"], where: "deleted_at IS NULL" },
  ])

export default OrderScheduleRun
