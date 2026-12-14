import { Button } from "@waylo-commerce/ui/components/button"
import { Input } from "@waylo-commerce/ui/components/input"
import { Label } from "@waylo-commerce/ui/components/label"
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@waylo-commerce/ui/components/sheet"
import { toast } from "@waylo-commerce/ui/components/toaster"
import { CalendarClockIcon } from "lucide-react"
import { type FormEvent, useId, useState } from "react"

import { scheduleCurrentCart } from "@/lib/data/order-schedules"
import { FREQUENCIES } from "@/modules/account/components/scheduled-orders/labels"
import NativeSelect from "@/modules/common/components/native-select"
import type { OrderScheduleFrequency } from "@/types/order-schedule"

const FOCUS = "outline-none focus-visible:shadow-focus"

const isoDay = (date: Date) => date.toISOString().slice(0, 10)

const tomorrowDay = () => isoDay(new Date(Date.now() + 24 * 60 * 60 * 1000))

// A run is placed in the morning of the chosen day; an end date covers that whole day.
const startOf = (day: string) => new Date(`${day}T09:00:00`).toISOString()
const endOf = (day: string) => new Date(`${day}T23:59:59`).toISOString()

/** "Schedule order" on the cart: orders a copy of this cart on a later date, once or on repeat. */
const ScheduleOrderButton = ({ disabled }: { disabled: boolean }) => {
  const id = useId()
  const [tomorrow] = useState(tomorrowDay)
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [frequency, setFrequency] = useState<OrderScheduleFrequency>("monthly")
  const [firstDay, setFirstDay] = useState(tomorrow)
  const [endDay, setEndDay] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const trimmed = name.trim()

  const handleOpenChange = (next: boolean) => {
    if (!isSaving) {
      setOpen(next)
    }
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!trimmed || !firstDay) {
      return
    }
    setIsSaving(true)
    try {
      await scheduleCurrentCart({
        name: trimmed,
        frequency,
        next_run_at: startOf(firstDay),
        ends_at: frequency !== "once" && endDay ? endOf(endDay) : null,
      })
      toast.success(`Scheduled "${trimmed}". Find it under Scheduled orders in your account.`)
      setOpen(false)
      setName("")
      setEndDay("")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn't schedule this order. Try again.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={disabled}
        className={`inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS}`}
        data-testid="schedule-order-button"
      >
        <CalendarClockIcon aria-hidden size={15} />
        Schedule order
      </button>

      <Sheet open={open} onOpenChange={handleOpenChange}>
        <SheetContent data-testid="schedule-order-sheet">
          <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
            <SheetHeader>
              <SheetTitle className="font-display text-xl uppercase">Schedule this order</SheetTitle>
              <SheetDescription className="text-ui text-muted-foreground">
                We’ll order these items on the date you pick, at that day’s prices, with the address and delivery
                in this cart. Your cart stays as it is.
              </SheetDescription>
            </SheetHeader>

            <SheetBody className="flex flex-col gap-4 overflow-y-auto">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor={`${id}-name`} size="small" weight="plus">
                  Name
                </Label>
                <Input
                  id={`${id}-name`}
                  required
                  autoFocus
                  maxLength={120}
                  placeholder="For example, Monthly restock"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  data-testid="schedule-order-name"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor={`${id}-frequency`} size="small" weight="plus">
                  How often
                </Label>
                <NativeSelect
                  id={`${id}-frequency`}
                  value={frequency}
                  onChange={(event) => {
                    const next = FREQUENCIES.find(({ value }) => value === event.target.value)
                    if (next) setFrequency(next.value)
                  }}
                  data-testid="schedule-order-frequency"
                >
                  {FREQUENCIES.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </NativeSelect>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor={`${id}-first`} size="small" weight="plus">
                  {frequency === "once" ? "Order on" : "First order on"}
                </Label>
                <Input
                  id={`${id}-first`}
                  type="date"
                  required
                  min={tomorrow}
                  value={firstDay}
                  onChange={(event) => setFirstDay(event.target.value)}
                  data-testid="schedule-order-first"
                />
              </div>
              {frequency !== "once" && (
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor={`${id}-end`} size="small" weight="plus">
                    End on (optional)
                  </Label>
                  <Input
                    id={`${id}-end`}
                    type="date"
                    min={firstDay || tomorrow}
                    value={endDay}
                    onChange={(event) => setEndDay(event.target.value)}
                    data-testid="schedule-order-end"
                  />
                </div>
              )}
              <p className="flex items-start gap-2.5 rounded-xl bg-muted px-3.5 py-3 text-ui text-muted-foreground">
                <CalendarClockIcon aria-hidden size={15} className="mt-0.5 shrink-0" />
                With your company’s payment terms the order is placed and invoiced. Otherwise we’ll email you to
                finish checkout.
              </p>
            </SheetBody>

            <SheetFooter>
              <SheetClose asChild>
                <Button type="button" variant="secondary" size="large" disabled={isSaving}>
                  Cancel
                </Button>
              </SheetClose>
              <Button
                type="submit"
                size="large"
                isLoading={isSaving}
                disabled={!trimmed || !firstDay}
                data-testid="schedule-order-submit"
              >
                Schedule
              </Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>
    </>
  )
}

export default ScheduleOrderButton
