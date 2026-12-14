import { mutate } from "@/lib/data/mutate"
import * as productLists from "@/lib/data/server/product-lists"
import type { ProductListLine } from "@/types/product-list"
import { createServerFn } from "@tanstack/react-start"

const listProductListsFn = createServerFn({
  method: "GET",
  strict: { output: false },
}).handler(() => productLists.listProductLists())

const retrieveProductListFn = createServerFn({
  method: "GET",
  strict: { output: false },
})
  .validator((id: string) => id)
  .handler(({ data }) => productLists.retrieveProductList(data))

const createProductListFn = createServerFn({
  method: "POST",
  strict: { output: false },
})
  .validator((name: string) => name)
  .handler(({ data }) => productLists.createProductList(data))

const updateProductListFn = createServerFn({
  method: "POST",
  strict: { output: false },
})
  .validator((data: { id: string; name?: string; shared?: boolean }) => data)
  .handler(({ data }) => productLists.updateProductList(data))

const deleteProductListFn = createServerFn({
  method: "POST",
  strict: { output: false },
})
  .validator((id: string) => id)
  .handler(({ data }) => productLists.deleteProductList(data))

const addToProductListFn = createServerFn({
  method: "POST",
  strict: { output: false },
})
  .validator((data: { id?: string; name?: string; items: ProductListLine[] }) => data)
  .handler(({ data }) => productLists.addToProductList(data))

const updateProductListItemFn = createServerFn({
  method: "POST",
  strict: { output: false },
})
  .validator((data: { id: string; itemId: string; quantity: number }) => data)
  .handler(({ data }) => productLists.updateProductListItem(data))

const removeProductListItemFn = createServerFn({
  method: "POST",
  strict: { output: false },
})
  .validator((data: { id: string; itemId: string }) => data)
  .handler(({ data }) => productLists.removeProductListItem(data))

const addProductListToCartFn = createServerFn({
  method: "POST",
  strict: { output: false },
})
  .validator((data: { id: string; countryCode: string; itemIds?: string[] }) => data)
  .handler(({ data }) => productLists.addProductListToCart(data))

const copyProductListFn = createServerFn({
  method: "POST",
  strict: { output: false },
})
  .validator((id: string) => id)
  .handler(({ data }) => productLists.copyProductList(data))

export const listProductLists = () => listProductListsFn()
export const retrieveProductList = (id: string) => retrieveProductListFn({ data: id })
export const createProductList = (name: string) => mutate(() => createProductListFn({ data: name }))
export const updateProductList = (data: { id: string; name?: string; shared?: boolean }) =>
  mutate(() => updateProductListFn({ data }))
export const deleteProductList = (id: string) => mutate(() => deleteProductListFn({ data: id }))
export const addToProductList = (data: { id?: string; name?: string; items: ProductListLine[] }) =>
  mutate(() => addToProductListFn({ data }))
export const updateProductListItem = (data: { id: string; itemId: string; quantity: number }) =>
  mutate(() => updateProductListItemFn({ data }))
export const removeProductListItem = (data: { id: string; itemId: string }) =>
  mutate(() => removeProductListItemFn({ data }))
export const addProductListToCart = (data: { id: string; countryCode: string; itemIds?: string[] }) =>
  mutate(() => addProductListToCartFn({ data }))
export const copyProductList = (id: string) => mutate(() => copyProductListFn({ data: id }))
