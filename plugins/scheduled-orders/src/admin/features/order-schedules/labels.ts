import type { OrderScheduleFrequency, OrderScheduleRunStatus, OrderScheduleStatus } from "./types"

type BadgeColor = "green" | "red" | "blue" | "orange" | "grey" | "purple"

export const SCHEDULE_STATUS: Record<OrderScheduleStatus, { label: string; color: BadgeColor }> = {
  active: { label: "Active", color: "green" },
  paused: { label: "Paused", color: "orange" },
  canceled: { label: "Canceled", color: "grey" },
  completed: { label: "Completed", color: "blue" },
}

export const SCHEDULE_STATUSES = Object.keys(SCHEDULE_STATUS) as OrderScheduleStatus[]

export const isScheduleStatus = (value: string): value is OrderScheduleStatus => value in SCHEDULE_STATUS

export const FREQUENCY_LABEL: Record<OrderScheduleFrequency, string> = {
  once: "Once",
  weekly: "Every week",
  every_2_weeks: "Every 2 weeks",
  monthly: "Every month",
  quarterly: "Every 3 months",
}

export const RUN_STATUS: Record<OrderScheduleRunStatus, { label: string; color: BadgeColor }> = {
  processing: { label: "Processing", color: "blue" },
  placed: { label: "Placed", color: "green" },
  needs_checkout: { label: "Needs checkout", color: "orange" },
  failed: { label: "Failed", color: "red" },
}
