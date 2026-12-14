import { useMutation, useQueryClient } from "@tanstack/react-query"
import { businessApplicationsApi } from "./api"
import { businessApplicationKeys } from "./query-keys"
import type { RejectBusinessApplication } from "./types"

// Approving creates a company, so the companies list changes too.
const useInvalidateApplication = (id: string) => {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: businessApplicationKeys.lists() }),
      queryClient.invalidateQueries({ queryKey: businessApplicationKeys.detail(id) }),
      queryClient.invalidateQueries({ queryKey: ["companies"] }),
    ])
}

export function useApproveBusinessApplication(id: string) {
  const invalidate = useInvalidateApplication(id)
  return useMutation({
    mutationFn: () => businessApplicationsApi.approve(id),
    onSuccess: () => invalidate(),
  })
}

export function useRejectBusinessApplication(id: string) {
  const invalidate = useInvalidateApplication(id)
  return useMutation({
    mutationFn: (body: RejectBusinessApplication) => businessApplicationsApi.reject(id, body),
    onSuccess: () => invalidate(),
  })
}
