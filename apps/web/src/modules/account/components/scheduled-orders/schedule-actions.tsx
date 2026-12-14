import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@waylo-commerce/ui/components/alert-dialog"
import { toast } from "@waylo-commerce/ui/components/toaster"
import { cn } from "@waylo-commerce/ui/lib/utils"
import { useNavigate, useParams } from "@tanstack/react-router"
import { useState } from "react"

import { changeOrderSchedule, openScheduleRunCart, type ScheduleAction } from "@/lib/data/order-schedules"
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from "@/modules/account/components/account-card"
import type { OrderSchedule } from "@/types/order-schedule"

const COPY: Record<ScheduleAction, { label: string; title: string; description: string; done: string }> = {
  pause: {
    label: "Pause",
    title: "Pause this scheduled order?",
    description: "Nothing is ordered until you resume it. Dates that pass while it’s paused are skipped.",
    done: "Paused",
  },
  resume: {
    label: "Resume",
    title: "Resume this scheduled order?",
    description: "It orders again from its next date still to come.",
    done: "Resumed",
  },
  cancel: {
    label: "Cancel schedule",
    title: "Cancel this scheduled order?",
    description: "It stops for good. Orders it already placed aren’t affected.",
    done: "Canceled",
  },
}

/** Pause or resume, and cancel. Only the buyer who made the schedule sees these. */
export const ScheduleActions = ({ schedule }: { schedule: OrderSchedule }) => {
  const [busy, setBusy] = useState(false)
  if (!schedule.is_owner || (schedule.status !== "active" && schedule.status !== "paused")) {
    return null
  }

  const run = async (action: ScheduleAction) => {
    setBusy(true)
    try {
      await changeOrderSchedule({ id: schedule.id, action })
      toast.success(`${COPY[action].done} “${schedule.name}”.`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn't change this scheduled order.")
    } finally {
      setBusy(false)
    }
  }

  const actions: ScheduleAction[] = [schedule.status === "active" ? "pause" : "resume", "cancel"]

  return (
    <div className="flex flex-wrap items-center gap-2">
      {actions.map((action) => (
        <AlertDialog key={action}>
          <AlertDialogTrigger asChild>
            <button
              type="button"
              disabled={busy}
              className={cn(SECONDARY_BUTTON, action === "cancel" && "text-destructive")}
              data-testid={`schedule-${action}`}
            >
              {COPY[action].label}
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{COPY[action].title}</AlertDialogTitle>
              <AlertDialogDescription>{COPY[action].description}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Back</AlertDialogCancel>
              <AlertDialogAction
                variant={action === "cancel" ? "danger" : undefined}
                onClick={() => void run(action)}
              >
                {COPY[action].label}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ))}
    </div>
  )
}

/** Opens a run's cart as the buyer's cart and goes to checkout. Their current cart comes back after ordering. */
export const FinishCheckoutButton = ({ scheduleId, runId }: { scheduleId: string; runId: string }) => {
  const { countryCode = "" } = useParams({ strict: false })
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)

  const open = async () => {
    setBusy(true)
    try {
      await openScheduleRunCart({ id: scheduleId, runId })
      await navigate({ href: `/${countryCode}/checkout` })
    } catch {
      toast.error("Couldn't open this order's cart.")
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      onClick={() => void open()}
      disabled={busy}
      className={PRIMARY_BUTTON}
      data-testid="schedule-run-checkout"
    >
      {busy ? "Opening…" : "Finish checkout"}
    </button>
  )
}
