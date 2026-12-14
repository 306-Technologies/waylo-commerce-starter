import {
  authenticate,
  defineMiddlewares,
  validateAndTransformBody,
  validateAndTransformQuery,
} from "@medusajs/framework/http"
import {
  AdminListOrderSchedulesQuerySchema,
  CreateOrderScheduleSchema,
  ListOrderScheduleRunsQuerySchema,
  UpdateOrderScheduleSchema,
} from "../schemas/order-schedules"
import { requireShopForCompanyMembers } from "./middlewares/require-shop-for-company-members"
import { adminOrderScheduleFields } from "./projections/order-schedule"

export default defineMiddlewares({
  routes: [
    {
      matcher: "/store/order-schedules*",
      middlewares: [authenticate("customer", ["session", "bearer"])],
    },
    {
      matcher: "/store/order-schedules",
      method: ["POST"],
      middlewares: [requireShopForCompanyMembers, validateAndTransformBody(CreateOrderScheduleSchema)],
    },
    {
      matcher: "/store/order-schedules/:id",
      method: ["POST"],
      middlewares: [requireShopForCompanyMembers, validateAndTransformBody(UpdateOrderScheduleSchema)],
    },
    {
      matcher: "/store/order-schedules/:id/resume",
      method: ["POST"],
      middlewares: [requireShopForCompanyMembers],
    },
    {
      matcher: "/store/order-schedules/:id/runs",
      method: ["GET"],
      middlewares: [validateAndTransformQuery(ListOrderScheduleRunsQuerySchema, { isList: true })],
    },
    // Admin routes are authenticated by Medusa.
    {
      matcher: "/admin/order-schedules",
      method: ["GET"],
      middlewares: [
        validateAndTransformQuery(AdminListOrderSchedulesQuerySchema, {
          defaults: adminOrderScheduleFields,
          allowed: adminOrderScheduleFields,
          isList: true,
        }),
      ],
    },
    {
      matcher: "/admin/order-schedules/:id/runs",
      method: ["GET"],
      middlewares: [validateAndTransformQuery(ListOrderScheduleRunsQuerySchema, { isList: true })],
    },
  ],
})
