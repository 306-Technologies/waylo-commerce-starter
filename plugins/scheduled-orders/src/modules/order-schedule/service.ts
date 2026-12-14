import { MedusaService } from "@medusajs/framework/utils"
import OrderSchedule from "./models/order-schedule"
import OrderScheduleRun from "./models/order-schedule-run"

class OrderScheduleModuleService extends MedusaService({ OrderSchedule, OrderScheduleRun }) {}

export default OrderScheduleModuleService
