import { listOrderSchedules } from "@/lib/data/order-schedules"
import { FEATURES } from "@/lib/features"
import AccountSpinner from "@/modules/account/components/account-spinner"
import ScheduledOrdersList from "@/modules/account/components/scheduled-orders"
import { createFileRoute, notFound } from "@tanstack/react-router"

export const Route = createFileRoute("/$countryCode/_main/account/_dashboard/scheduled-orders/")({
  staticData: {
    accountHeader: { title: "Scheduled orders", ownCards: true },
  },
  beforeLoad: ({ context }) => {
    if (!FEATURES.scheduledOrders || !context.catalogAccess.canOrder) {
      throw notFound()
    }
  },
  loader: async () => ({ schedules: await listOrderSchedules() }),
  head: () => ({
    meta: [
      { title: "Scheduled orders" },
      { name: "description", content: "Orders you scheduled for later or on repeat." },
    ],
  }),
  pendingComponent: AccountSpinner,
  component: ScheduledOrders,
})

function ScheduledOrders() {
  const { schedules } = Route.useLoaderData()
  return <ScheduledOrdersList schedules={schedules} />
}
