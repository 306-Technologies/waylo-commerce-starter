import { StatusBadge } from "@waylo-commerce/ui/components/badge"
import { cn } from "@waylo-commerce/ui/lib/utils"
import { formatDateAndTime } from "@waylo-commerce/utils"
import { CalendarClockIcon } from "lucide-react"

import { SMALL_BUTTON } from "@/modules/account/components/account-card"
import LocalizedClientLink from "@/modules/common/components/localized-client-link"
import type { OrderSchedule } from "@/types/order-schedule"

import { SCHEDULE_STATUS, frequencyLabel } from "./labels"

const TH = "py-2 pr-4 font-medium"
const TD = "py-3 pr-4"

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`

export const ownerName = (schedule: OrderSchedule) =>
  [schedule.owner.first_name, schedule.owner.last_name].filter(Boolean).join(" ") || "A colleague"

/** The Scheduled orders page card: a row per schedule, the buyer's own and, with company access, colleagues'. */
const ScheduledOrdersList = ({ schedules }: { schedules: OrderSchedule[] }) => (
  <section
    className="flex flex-col gap-3 rounded-3xl bg-card px-5 pb-4 pt-5 text-card-foreground"
    data-testid="scheduled-orders-wrapper"
  >
    <h2 className="flex items-baseline gap-2 text-lg font-semibold">
      All scheduled orders
      <span className="font-mono text-2xs font-medium uppercase tracking-wider text-muted-foreground">
        {plural(schedules.length, "schedule")}
      </span>
    </h2>

    {schedules.length ? (
      <div className="-mx-1 overflow-x-auto px-1">
        <table className="w-full min-w-[50rem] text-ui" data-testid="scheduled-orders">
          <thead>
            <tr className="border-b border-border text-left font-mono text-2xs font-medium uppercase tracking-wider text-muted-foreground">
              <th className={TH}>Schedule</th>
              <th className={cn(TH, "w-40")}>How often</th>
              <th className={cn(TH, "w-52")}>Next order</th>
              <th className={cn(TH, "w-32")}>Items</th>
              <th className={cn(TH, "w-28")}>Status</th>
              <th className="w-20 py-2">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {schedules.map((schedule) => (
              <tr key={schedule.id} className="border-b border-border last:border-0" data-testid="scheduled-order-row">
                <td className={TD}>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <LocalizedClientLink
                      href={`/account/scheduled-orders/${schedule.id}`}
                      className="truncate font-semibold outline-none hover:underline focus-visible:underline"
                    >
                      {schedule.name}
                    </LocalizedClientLink>
                    <span className="text-xs text-muted-foreground">
                      {schedule.is_owner ? "Scheduled by you" : `Scheduled by ${ownerName(schedule)}`}
                    </span>
                  </span>
                </td>
                <td className={cn(TD, "whitespace-nowrap")}>{frequencyLabel(schedule.frequency)}</td>
                <td className={cn(TD, "whitespace-nowrap text-muted-foreground")}>
                  {schedule.next_run_at ? formatDateAndTime(schedule.next_run_at) : "-"}
                </td>
                <td className={cn(TD, "whitespace-nowrap")}>{plural(schedule.item_count, "item")}</td>
                <td className={TD}>
                  <StatusBadge color={SCHEDULE_STATUS[schedule.status].color}>
                    {SCHEDULE_STATUS[schedule.status].label}
                  </StatusBadge>
                </td>
                <td className="py-3 text-right">
                  <LocalizedClientLink href={`/account/scheduled-orders/${schedule.id}`} className={SMALL_BUTTON}>
                    View
                  </LocalizedClientLink>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ) : (
      <p className="py-6 text-center text-sm text-muted-foreground" data-testid="scheduled-orders-empty">
        No scheduled orders yet. Use “Schedule order” on your cart to order it later or on repeat.
      </p>
    )}

    <p className="flex items-center gap-2.5 rounded-xl bg-muted px-3.5 py-3 text-ui text-muted-foreground">
      <CalendarClockIcon aria-hidden size={15} className="shrink-0" />
      Each order is placed at that day’s prices. When it can’t be paid on your company’s terms, we’ll ask you to finish
      checkout.
    </p>
  </section>
)

export default ScheduledOrdersList
