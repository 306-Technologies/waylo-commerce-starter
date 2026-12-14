import { StatusBadge } from "@waylo-commerce/ui/components/badge"
import { formatDateAndTime } from "@waylo-commerce/utils"
import { createFileRoute, notFound } from "@tanstack/react-router"

import { listOrderScheduleRuns, retrieveOrderSchedule } from "@/lib/data/order-schedules"
import { FEATURES } from "@/lib/features"
import { AccountCard, DetailRow } from "@/modules/account/components/account-card"
import AccountSpinner from "@/modules/account/components/account-spinner"
import {
  ScheduleActionsHeader,
  ScheduleBadge,
  ScheduleSubtitle,
  ScheduleTitle,
} from "@/modules/account/components/scheduled-orders/header"
import { RUN_STATUS, frequencyLabel, reasonText } from "@/modules/account/components/scheduled-orders/labels"
import { FinishCheckoutButton } from "@/modules/account/components/scheduled-orders/schedule-actions"
import LocalizedClientLink from "@/modules/common/components/localized-client-link"
import type { OrderScheduleAddress } from "@/types/order-schedule"

export const Route = createFileRoute("/$countryCode/_main/account/_dashboard/scheduled-orders/$id")({
  staticData: {
    accountHeader: {
      title: "Scheduled order",
      Title: ScheduleTitle,
      Badge: ScheduleBadge,
      Subtitle: ScheduleSubtitle,
      Actions: ScheduleActionsHeader,
      back: { href: "/account/scheduled-orders", label: "Back to scheduled orders" },
      ownCards: true,
    },
  },
  beforeLoad: ({ context }) => {
    if (!FEATURES.scheduledOrders || !context.catalogAccess.canOrder) {
      throw notFound()
    }
  },
  loader: async ({ params }) => {
    const [schedule, runs] = await Promise.all([
      retrieveOrderSchedule(params.id),
      listOrderScheduleRuns(params.id).catch(() => []),
    ])
    if (!schedule) {
      throw notFound()
    }
    return { schedule, runs }
  },
  head: ({ loaderData }) => (loaderData ? { meta: [{ title: loaderData.schedule.name }] } : {}),
  pendingComponent: AccountSpinner,
  component: ScheduledOrderPage,
})

const addressLines = (address: OrderScheduleAddress | null) =>
  address
    ? [
        [address.first_name, address.last_name].filter(Boolean).join(" "),
        address.company,
        [address.address_1, address.address_2].filter(Boolean).join(", "),
        [address.postal_code, address.city, address.province].filter(Boolean).join(" "),
        address.country_code.toUpperCase(),
      ].filter(Boolean)
    : []

function ScheduledOrderPage() {
  const { schedule, runs } = Route.useLoaderData()
  const shipping = addressLines(schedule.shipping_address)

  return (
    <div className="grid items-start gap-4 xlarge:grid-cols-cart" data-testid="scheduled-order">
      <div className="flex min-w-0 flex-col gap-4">
        <AccountCard title="Items" aside={`${schedule.item_count} items`}>
          <ul className="flex flex-col divide-y divide-border">
            {schedule.items.map((item) => (
              <li key={item.variant_id} className="flex items-center gap-3 py-3 text-ui">
                {item.thumbnail ? (
                  <img src={item.thumbnail} alt="" className="size-12 shrink-0 rounded-lg bg-muted object-cover" />
                ) : (
                  <span className="size-12 shrink-0 rounded-lg bg-muted" />
                )}
                <span className="flex min-w-0 flex-1 flex-col">
                  {item.product_handle ? (
                    <LocalizedClientLink href={`/products/${item.product_handle}`} className="truncate font-medium hover:underline">
                      {item.title}
                    </LocalizedClientLink>
                  ) : (
                    <span className="truncate font-medium">{item.title ?? "No longer sold"}</span>
                  )}
                  <span className="truncate text-xs text-muted-foreground">
                    {[item.variant_title, item.sku].filter(Boolean).join(" · ")}
                  </span>
                </span>
                <span className="font-mono">×{item.quantity}</span>
              </li>
            ))}
          </ul>
        </AccountCard>

        <AccountCard title="Orders" aside={`${runs.length} so far`} testId="scheduled-order-runs">
          {runs.length ? (
            <ul className="flex flex-col divide-y divide-border">
              {runs.map((run) => (
                <li key={run.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-ui">
                  <span className="flex flex-col gap-0.5">
                    <span className="font-medium">{formatDateAndTime(run.scheduled_for)}</span>
                    {run.status === "needs_checkout" && (
                      <span className="text-xs text-muted-foreground">{reasonText(run.reason_code)}</span>
                    )}
                  </span>
                  <span className="flex items-center gap-2">
                    {run.order_id && (
                      <LocalizedClientLink href={`/account/orders/details/${run.order_id}`} className="hover:underline">
                        View order
                      </LocalizedClientLink>
                    )}
                    {run.status === "needs_checkout" && run.cart_id && schedule.is_owner && (
                      <FinishCheckoutButton scheduleId={schedule.id} runId={run.id} />
                    )}
                    <StatusBadge color={RUN_STATUS[run.status].color}>{RUN_STATUS[run.status].label}</StatusBadge>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-3 text-ui text-muted-foreground">Nothing ordered yet.</p>
          )}
        </AccountCard>
      </div>

      <AccountCard title="Details">
        <div className="flex flex-col gap-3">
          <DetailRow label="How often">{frequencyLabel(schedule.frequency)}</DetailRow>
          <DetailRow label="Next order">
            {schedule.next_run_at ? formatDateAndTime(schedule.next_run_at) : "-"}
          </DetailRow>
          <DetailRow label="Ends">{schedule.ends_at ? formatDateAndTime(schedule.ends_at) : "Never"}</DetailRow>
          <DetailRow label="Delivery">{schedule.shipping_option?.name ?? "Chosen at checkout"}</DetailRow>
          <DetailRow label="Ship to">
            {shipping.length ? (
              <span className="flex flex-col">
                {shipping.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </span>
            ) : (
              "Chosen at checkout"
            )}
          </DetailRow>
        </div>
      </AccountCard>
    </div>
  )
}
