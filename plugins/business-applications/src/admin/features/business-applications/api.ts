import { sdk } from "../../lib/sdk"
import type {
  BusinessApplicationResponse,
  ListBusinessApplicationsQuery,
  ListBusinessApplicationsResponse,
  RejectBusinessApplication,
} from "./types"

const path = (id: string) => `/admin/business-applications/${encodeURIComponent(id)}`

export const businessApplicationsApi = {
  list: (query: ListBusinessApplicationsQuery) =>
    sdk.client.fetch<ListBusinessApplicationsResponse>("/admin/business-applications", { query }),
  retrieve: (id: string) => sdk.client.fetch<BusinessApplicationResponse>(path(id)),
  approve: (id: string) => sdk.client.fetch<BusinessApplicationResponse>(`${path(id)}/approve`, { method: "POST" }),
  reject: (id: string, body: RejectBusinessApplication) =>
    sdk.client.fetch<BusinessApplicationResponse>(`${path(id)}/reject`, { method: "POST", body }),
}
