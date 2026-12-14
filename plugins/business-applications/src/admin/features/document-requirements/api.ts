import { sdk } from "../../lib/sdk"
import type {
  CreateDocumentRegion,
  DocumentRegionResponse,
  DocumentRequirementFields,
  DocumentRequirementResponse,
  ListDocumentRegionsQuery,
  ListDocumentRegionsResponse,
} from "./types"

const regionPath = (id: string) => `/admin/document-regions/${encodeURIComponent(id)}`
const requirementPath = (id: string) => `/admin/document-requirements/${encodeURIComponent(id)}`

export const documentRequirementsApi = {
  listRegions: (query: ListDocumentRegionsQuery) =>
    sdk.client.fetch<ListDocumentRegionsResponse>("/admin/document-regions", { query }),
  retrieveRegion: (id: string) => sdk.client.fetch<DocumentRegionResponse>(regionPath(id)),
  createRegion: (body: CreateDocumentRegion) =>
    sdk.client.fetch<DocumentRegionResponse>("/admin/document-regions", { method: "POST", body }),
  deleteRegion: (id: string) => sdk.client.fetch<{ id: string; deleted: boolean }>(regionPath(id), { method: "DELETE" }),
  createRequirement: (regionId: string, body: DocumentRequirementFields) =>
    sdk.client.fetch<DocumentRequirementResponse>(`${regionPath(regionId)}/requirements`, { method: "POST", body }),
  updateRequirement: (id: string, body: DocumentRequirementFields) =>
    sdk.client.fetch<DocumentRequirementResponse>(requirementPath(id), { method: "POST", body }),
  deleteRequirement: (id: string) =>
    sdk.client.fetch<{ id: string; deleted: boolean }>(requirementPath(id), { method: "DELETE" }),
}
