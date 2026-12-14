import {
  createTableAdapter,
  type ConfigurableTableData,
  type ConfigurableTableQuery,
} from "@waylo-commerce/admin-ui"
import { useDocumentRegions } from "../queries"
import type { DocumentRegion } from "../types"
import { createDocumentRegionColumns } from "./document-region-columns"

/** Matches `src/api/admin/views/document-regions/columns`. */
const DOCUMENT_REGION_VIEW_ENTITY = "document-regions"

const useDocumentRegionTableData = (
  _fields: string,
  query: ConfigurableTableQuery
): ConfigurableTableData<DocumentRegion> => {
  const { data, isLoading, isError, error, refetch } = useDocumentRegions({
    limit: query.limit,
    offset: query.offset,
  })

  return {
    data: data?.document_regions,
    count: data?.count,
    isLoading,
    isError,
    error,
    refetch,
  }
}

export const documentRegionsTableAdapter = createTableAdapter<DocumentRegion>({
  entity: DOCUMENT_REGION_VIEW_ENTITY,
  entityName: "Document requirements",
  getColumns: () => createDocumentRegionColumns(),
  useData: useDocumentRegionTableData,
  getRowHref: (region) => `/settings/document-requirements/${region.id}`,
  emptyState: {
    empty: {
      heading: "No countries",
      description: "There are no countries to display.",
    },
  },
})
