import { useMutation, useQueryClient } from "@tanstack/react-query"
import { documentRequirementsApi } from "./api"
import { documentRegionKeys } from "./query-keys"
import type { CreateDocumentRegion, DocumentRequirementFields } from "./types"

// Lists show each region's document count, and a state's page shows its country's documents.
const useInvalidateRegions = () => {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: documentRegionKeys.lists() }),
      queryClient.invalidateQueries({ queryKey: documentRegionKeys.details() }),
    ])
}

export function useCreateDocumentRegion() {
  const invalidate = useInvalidateRegions()
  return useMutation({
    mutationFn: (body: CreateDocumentRegion) => documentRequirementsApi.createRegion(body),
    onSuccess: () => invalidate(),
  })
}

export function useDeleteDocumentRegion(id: string) {
  const queryClient = useQueryClient()
  const invalidate = useInvalidateRegions()
  return useMutation({
    mutationFn: () => documentRequirementsApi.deleteRegion(id),
    onSuccess: async () => {
      queryClient.removeQueries({ queryKey: documentRegionKeys.detail(id) })
      await invalidate()
    },
  })
}

export function useCreateDocumentRequirement(regionId: string) {
  const invalidate = useInvalidateRegions()
  return useMutation({
    mutationFn: (body: DocumentRequirementFields) => documentRequirementsApi.createRequirement(regionId, body),
    onSuccess: () => invalidate(),
  })
}

export function useUpdateDocumentRequirement(id: string) {
  const invalidate = useInvalidateRegions()
  return useMutation({
    mutationFn: (body: DocumentRequirementFields) => documentRequirementsApi.updateRequirement(id, body),
    onSuccess: () => invalidate(),
  })
}

export function useDeleteDocumentRequirement() {
  const invalidate = useInvalidateRegions()
  return useMutation({
    mutationFn: (id: string) => documentRequirementsApi.deleteRequirement(id),
    onSuccess: () => invalidate(),
  })
}
