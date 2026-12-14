import { useMutation, useQueryClient } from "@tanstack/react-query"
import { orderSchedulesApi } from "./api"
import { orderScheduleKeys } from "./query-keys"

export type ScheduleAction = "pause" | "resume" | "cancel"

export function useOrderScheduleAction(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (action: ScheduleAction) => orderSchedulesApi[action](id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: orderScheduleKeys.all }),
  })
}
