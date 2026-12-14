import { Module } from "@medusajs/framework/utils"
import BusinessApplicationModuleService from "./service"

export const BUSINESS_APPLICATION_MODULE = "businessApplication"

export default Module(BUSINESS_APPLICATION_MODULE, {
  service: BusinessApplicationModuleService,
})
