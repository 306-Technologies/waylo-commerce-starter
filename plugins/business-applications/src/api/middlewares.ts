import {
  authenticate,
  defineMiddlewares,
  validateAndTransformBody,
  validateAndTransformQuery,
} from "@medusajs/framework/http"
import {
  AdminCreateDocumentRegionSchema,
  AdminDocumentRequirementFieldsSchema,
  AdminListDocumentRegionsQuerySchema,
  StoreListDocumentRequirementsQuerySchema,
} from "../schemas/document-requirements"
import {
  AdminListBusinessApplicationsQuerySchema,
  AdminRejectBusinessApplicationSchema,
  StoreCreateBusinessApplicationSchema,
  StoreSignBusinessApplicationSchema,
  StoreUpdateBusinessApplicationSchema,
  StoreUploadApplicationDocumentSchema,
} from "../schemas/business-applications"
import { uploadApplicationDocument, uploadApplicationSignature } from "./middlewares/upload-application-file"

export default defineMiddlewares({
  routes: [
    {
      matcher: "/admin/document-regions",
      method: ["GET"],
      middlewares: [
        validateAndTransformQuery(AdminListDocumentRegionsQuerySchema, {
          defaults: ["id"],
          allowed: ["id"],
          isList: true,
        }),
      ],
    },
    {
      matcher: "/admin/document-regions",
      method: ["POST"],
      middlewares: [validateAndTransformBody(AdminCreateDocumentRegionSchema)],
    },
    {
      matcher: "/admin/document-regions/:id/requirements",
      method: ["POST"],
      middlewares: [validateAndTransformBody(AdminDocumentRequirementFieldsSchema)],
    },
    {
      matcher: "/admin/document-requirements/:id",
      method: ["POST"],
      middlewares: [validateAndTransformBody(AdminDocumentRequirementFieldsSchema)],
    },
    {
      matcher: "/store/document-requirements",
      method: ["GET"],
      middlewares: [validateAndTransformQuery(StoreListDocumentRequirementsQuerySchema, {})],
    },
    {
      matcher: "/admin/business-applications",
      method: ["GET"],
      middlewares: [
        validateAndTransformQuery(AdminListBusinessApplicationsQuerySchema, {
          defaults: ["id"],
          allowed: ["id"],
          isList: true,
        }),
      ],
    },
    {
      matcher: "/admin/business-applications/:id/reject",
      method: ["POST"],
      middlewares: [validateAndTransformBody(AdminRejectBusinessApplicationSchema)],
    },
    {
      matcher: "/store/business-applications*",
      middlewares: [authenticate("customer", ["session", "bearer"])],
    },
    {
      matcher: "/store/business-applications",
      method: ["POST"],
      middlewares: [validateAndTransformBody(StoreCreateBusinessApplicationSchema)],
    },
    {
      matcher: "/store/business-applications/me",
      method: ["POST"],
      middlewares: [validateAndTransformBody(StoreUpdateBusinessApplicationSchema)],
    },
    {
      matcher: "/store/business-applications/me/documents",
      method: ["POST"],
      bodyParser: false,
      middlewares: [uploadApplicationDocument, validateAndTransformBody(StoreUploadApplicationDocumentSchema)],
    },
    {
      matcher: "/store/business-applications/me/signature",
      method: ["POST"],
      bodyParser: false,
      middlewares: [uploadApplicationSignature, validateAndTransformBody(StoreSignBusinessApplicationSchema)],
    },
  ],
})
