import {
  authenticate,
  defineMiddlewares,
  validateAndTransformBody,
  validateAndTransformQuery,
} from "@medusajs/framework/http"
import {
  AddProductListItemsSchema,
  AddProductListToCartSchema,
  CopyProductListSchema,
  CreateProductListSchema,
  ListCustomerProductListsQuerySchema,
  UpdateProductListItemSchema,
  UpdateProductListSchema,
} from "../schemas/product-lists"

export default defineMiddlewares({
  routes: [
    // Admin routes are authenticated by Medusa.
    {
      matcher: "/admin/customers/:id/product-lists",
      method: ["GET"],
      middlewares: [validateAndTransformQuery(ListCustomerProductListsQuerySchema, { isList: true })],
    },
    {
      matcher: "/store/product-lists*",
      middlewares: [authenticate("customer", ["session", "bearer"])],
    },
    {
      matcher: "/store/product-lists",
      method: ["POST"],
      middlewares: [validateAndTransformBody(CreateProductListSchema)],
    },
    {
      matcher: "/store/product-lists/:id",
      method: ["POST"],
      middlewares: [validateAndTransformBody(UpdateProductListSchema)],
    },
    {
      matcher: "/store/product-lists/:id/items",
      method: ["POST"],
      middlewares: [validateAndTransformBody(AddProductListItemsSchema)],
    },
    {
      matcher: "/store/product-lists/:id/items/:item_id",
      method: ["POST"],
      middlewares: [validateAndTransformBody(UpdateProductListItemSchema)],
    },
    {
      matcher: "/store/product-lists/:id/add-to-cart",
      method: ["POST"],
      middlewares: [validateAndTransformBody(AddProductListToCartSchema)],
    },
    {
      matcher: "/store/product-lists/:id/copy",
      method: ["POST"],
      middlewares: [validateAndTransformBody(CopyProductListSchema)],
    },
  ],
})
