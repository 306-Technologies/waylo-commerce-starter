import { Module } from "@medusajs/framework/utils"
import ProductListModuleService from "./service"

export const PRODUCT_LIST_MODULE = "productList"

export default Module(PRODUCT_LIST_MODULE, {
  service: ProductListModuleService,
})
