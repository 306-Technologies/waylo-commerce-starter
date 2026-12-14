import type { AdminApiComponents } from "@waylo-commerce/types"

type Schemas = AdminApiComponents["schemas"]

export type BusinessApplication = Schemas["AdminBusinessApplication"]
export type BusinessApplicationStatus = Schemas["BusinessApplicationStatus"]
export type BusinessApplicationFields = Schemas["BusinessApplicationFields"]
export type ApplicationDocument = Schemas["AdminApplicationDocument"]
export type RejectBusinessApplication = Schemas["AdminRejectBusinessApplication"]

export type ListBusinessApplicationsQuery = {
  limit?: number
  offset?: number
  status?: BusinessApplicationStatus[]
}

export type ListBusinessApplicationsResponse = {
  business_applications: BusinessApplication[]
  count: number
  limit: number
  offset: number
}

export type BusinessApplicationResponse = { business_application: BusinessApplication }
