import type { StoreApiComponents } from "@waylo-commerce/types"

export type ProductList = StoreApiComponents["schemas"]["ProductList"]
export type ProductListDetail = StoreApiComponents["schemas"]["ProductListDetail"]
export type ProductListItem = StoreApiComponents["schemas"]["ProductListItem"]
export type ProductListCartResult = StoreApiComponents["schemas"]["ProductListCartResult"]

export type ProductListLine = { variant_id: string; quantity: number }
