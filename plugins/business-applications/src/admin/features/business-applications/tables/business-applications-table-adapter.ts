import {
  createTableAdapter,
  toStringList,
  type ConfigurableTableData,
  type ConfigurableTableQuery,
} from "@waylo-commerce/admin-ui"
import { isApplicationStatus } from "../labels"
import { useBusinessApplications } from "../queries"
import type { BusinessApplication, ListBusinessApplicationsQuery } from "../types"
import { createBusinessApplicationColumns } from "./columns"
import { businessApplicationFilters } from "./filters"

/** Matches `src/api/admin/views/business-applications/columns`. */
const BUSINESS_APPLICATION_VIEW_ENTITY = "business-applications"

// The list route takes `status` as repeated keys, so this maps the query itself.
const toListQuery = (query: ConfigurableTableQuery): ListBusinessApplicationsQuery => {
  const status = toStringList(query.status)?.filter(isApplicationStatus)
  return {
    limit: query.limit,
    offset: query.offset,
    ...(status?.length ? { status } : {}),
  }
}

const useBusinessApplicationTableData = (
  _fields: string,
  query: ConfigurableTableQuery
): ConfigurableTableData<BusinessApplication> => {
  const { data, isLoading, isError, error, refetch } = useBusinessApplications(toListQuery(query))
  return {
    data: data?.business_applications,
    count: data?.count,
    isLoading,
    isError,
    error,
    refetch,
  }
}

export const businessApplicationsTableAdapter = createTableAdapter<BusinessApplication>({
  entity: BUSINESS_APPLICATION_VIEW_ENTITY,
  entityName: "Applications",
  filters: businessApplicationFilters,
  getColumns: () => createBusinessApplicationColumns(),
  useData: useBusinessApplicationTableData,
  getRowHref: (application) => `/business-applications/${application.id}`,
  // The list route doesn't accept `q`.
  enableSearch: false,
  emptyState: {
    empty: {
      heading: "No applications",
      description: "There are no applications to display.",
    },
  },
})
