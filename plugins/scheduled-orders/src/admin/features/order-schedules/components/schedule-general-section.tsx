import { ActionMenu, SectionRow } from "@medusajs/dashboard/components"
import { PauseSolid, PlaySolid, XCircle } from "@medusajs/icons"
import { Container, Heading, toast, usePrompt } from "@medusajs/ui"
import { formatDateAndTime } from "@waylo-commerce/utils"
import { FREQUENCY_LABEL } from "../labels"
import { type ScheduleAction, useOrderScheduleAction } from "../mutations"
import type { OrderScheduleDetail } from "../types"
import { ScheduleStatusBadge } from "./schedule-status-badge"

const CONFIRM: Record<ScheduleAction, { title: string; description: string; confirmText: string; done: string }> = {
  pause: {
    title: "Pause scheduled order?",
    description: "No orders are placed until it's resumed. Dates that pass while it's paused are skipped.",
    confirmText: "Pause",
    done: "Scheduled order paused",
  },
  resume: {
    title: "Resume scheduled order?",
    description: "It runs again from its next date still to come.",
    confirmText: "Resume",
    done: "Scheduled order resumed",
  },
  cancel: {
    title: "Cancel scheduled order?",
    description: "It stops for good. Orders it already placed are kept.",
    confirmText: "Cancel scheduled order",
    done: "Scheduled order canceled",
  },
}

const dateOrDash = (value: string | null) => (value ? formatDateAndTime(value) : "-")

export const ScheduleGeneralSection = ({ schedule }: { schedule: OrderScheduleDetail }) => {
  const prompt = usePrompt()
  const action = useOrderScheduleAction(schedule.id)

  const run = async (kind: ScheduleAction) => {
    const { done, ...copy } = CONFIRM[kind]
    if (!(await prompt({ ...copy, cancelText: "Back" }))) {
      return
    }
    try {
      await action.mutateAsync(kind)
      toast.success(done)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong")
    }
  }

  const open = schedule.status === "active" || schedule.status === "paused"
  const groups = open
    ? [
        {
          actions:
            schedule.status === "active"
              ? [{ icon: <PauseSolid />, label: "Pause", onClick: () => run("pause") }]
              : [{ icon: <PlaySolid />, label: "Resume", onClick: () => run("resume") }],
        },
        { actions: [{ icon: <XCircle />, label: "Cancel", onClick: () => run("cancel") }] },
      ]
    : []

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-x-3">
          <Heading>{schedule.name}</Heading>
          <ScheduleStatusBadge status={schedule.status} />
        </div>
        {groups.length > 0 && <ActionMenu groups={groups} />}
      </div>
      <SectionRow title="Frequency" value={FREQUENCY_LABEL[schedule.frequency]} />
      <SectionRow title="Next run" value={dateOrDash(schedule.next_run_at)} />
      <SectionRow title="Last run" value={dateOrDash(schedule.last_run_at)} />
      <SectionRow title="Ends" value={dateOrDash(schedule.ends_at)} />
      <SectionRow title="Shipping" value={schedule.shipping_option?.name ?? "-"} />
      <SectionRow title="Created" value={formatDateAndTime(schedule.created_at)} />
    </Container>
  )
}
