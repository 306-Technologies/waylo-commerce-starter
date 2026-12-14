import type { StatusBadgeColor } from "@waylo-commerce/ui/components/badge"

import type { OrderScheduleFrequency, OrderScheduleRun, OrderScheduleStatus } from "@/types/order-schedule"

export const FREQUENCIES: { value: OrderScheduleFrequency; label: string }[] = [
  { value: "once", label: "Once" },
  { value: "weekly", label: "Every week" },
  { value: "every_2_weeks", label: "Every 2 weeks" },
  { value: "monthly", label: "Every month" },
  { value: "quarterly", label: "Every 3 months" },
]

export const frequencyLabel = (frequency: OrderScheduleFrequency) =>
  FREQUENCIES.find(({ value }) => value === frequency)?.label ?? frequency

export const SCHEDULE_STATUS: Record<OrderScheduleStatus, { label: string; color: StatusBadgeColor }> = {
  active: { label: "Active", color: "green" },
  paused: { label: "Paused", color: "orange" },
  canceled: { label: "Canceled", color: "grey" },
  completed: { label: "Completed", color: "blue" },
}

export const RUN_STATUS: Record<OrderScheduleRun["status"], { label: string; color: StatusBadgeColor }> = {
  processing: { label: "Placing", color: "blue" },
  placed: { label: "Placed", color: "green" },
  needs_checkout: { label: "Needs checkout", color: "orange" },
  failed: { label: "Not placed", color: "red" },
}

const REASONS: Record<string, string> = {
  net_terms_required: "Your company has no payment terms, so finish checkout to pay.",
  net_terms_overdue: "Your company has an overdue invoice.",
  credit_limit_exceeded: "The order is over your company's credit limit.",
  spending_limit_exceeded: "The order is over your spending limit.",
  approval_required: "The order needs approval from your company.",
  shipping_unavailable: "The delivery option isn't available any more.",
  payment_unavailable: "No payment method was available.",
}

export const reasonText = (code: string | null) =>
  code ? (REASONS[code] ?? "Checkout couldn't be completed automatically.") : null
