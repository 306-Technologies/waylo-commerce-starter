import "@tanstack/react-start/server-only"

import { sdk } from "@/lib/config"
import { getOrSetCart } from "@/lib/data/server/cart"
import { getAuthHeaders } from "@/lib/data/server/cookies"
import medusaError from "@/lib/util/medusa-error"
import type { ProductList, ProductListCartResult, ProductListDetail, ProductListLine } from "@/types/product-list"

const path = (id: string) => `/store/product-lists/${encodeURIComponent(id)}`

export async function listProductLists(): Promise<ProductList[]> {
  const { product_lists } = await sdk.client.fetch<{ product_lists: ProductList[] }>("/store/product-lists", {
    method: "GET",
    headers: await getAuthHeaders(),
  })
  return product_lists
}

export async function retrieveProductList(id: string): Promise<ProductListDetail | null> {
  return sdk.client
    .fetch<{ product_list: ProductListDetail }>(path(id), { method: "GET", headers: await getAuthHeaders() })
    .then(({ product_list }) => product_list)
    .catch(() => null)
}

export async function createProductList(name: string): Promise<ProductList> {
  const { product_list } = await sdk.client
    .fetch<{ product_list: ProductList }>("/store/product-lists", {
      method: "POST",
      headers: await getAuthHeaders(),
      body: { name },
    })
    .catch(medusaError)
  return product_list
}

export async function updateProductList({
  id,
  name,
  shared,
}: {
  id: string
  name?: string
  shared?: boolean
}): Promise<ProductList> {
  const { product_list } = await sdk.client
    .fetch<{ product_list: ProductList }>(path(id), {
      method: "POST",
      headers: await getAuthHeaders(),
      body: { name, shared },
    })
    .catch(medusaError)
  return product_list
}

export async function deleteProductList(id: string): Promise<void> {
  await sdk.client.fetch(path(id), { method: "DELETE", headers: await getAuthHeaders() }).catch(medusaError)
}

// Adds lines to an existing list, or to a new one under `name`. A variant already in the list takes the new quantity.
export async function addToProductList({
  id,
  name,
  items,
}: {
  id?: string
  name?: string
  items: ProductListLine[]
}): Promise<ProductListDetail> {
  const listId = id ?? (name ? (await createProductList(name)).id : null)
  if (!listId) {
    throw new Error("Choose a list or name a new one")
  }
  const { product_list } = await sdk.client
    .fetch<{ product_list: ProductListDetail }>(`${path(listId)}/items`, {
      method: "POST",
      headers: await getAuthHeaders(),
      body: { items },
    })
    .catch(medusaError)
  return product_list
}

export async function updateProductListItem({
  id,
  itemId,
  quantity,
}: {
  id: string
  itemId: string
  quantity: number
}): Promise<ProductListDetail> {
  const { product_list } = await sdk.client
    .fetch<{ product_list: ProductListDetail }>(`${path(id)}/items/${encodeURIComponent(itemId)}`, {
      method: "POST",
      headers: await getAuthHeaders(),
      body: { quantity },
    })
    .catch(medusaError)
  return product_list
}

export async function removeProductListItem({ id, itemId }: { id: string; itemId: string }): Promise<void> {
  await sdk.client
    .fetch(`${path(id)}/items/${encodeURIComponent(itemId)}`, { method: "DELETE", headers: await getAuthHeaders() })
    .catch(medusaError)
}

export async function addProductListToCart({
  id,
  countryCode,
  itemIds,
}: {
  id: string
  countryCode: string
  itemIds?: string[]
}): Promise<{ added: number; results: ProductListCartResult[] }> {
  const cart = await getOrSetCart(countryCode)
  if (!cart) {
    throw new Error("Error retrieving or creating cart")
  }
  const { added, results } = await sdk.client
    .fetch<{ added: number; results: ProductListCartResult[] }>(`${path(id)}/add-to-cart`, {
      method: "POST",
      headers: await getAuthHeaders(),
      body: { cart_id: cart.id, item_ids: itemIds },
    })
    .catch(medusaError)
  return { added, results }
}

export async function copyProductList(id: string): Promise<ProductList> {
  const { product_list } = await sdk.client
    .fetch<{ product_list: ProductList }>(`${path(id)}/copy`, {
      method: "POST",
      headers: await getAuthHeaders(),
      body: {},
    })
    .catch(medusaError)
  return product_list
}
