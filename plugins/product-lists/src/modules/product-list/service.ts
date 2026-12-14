import { MedusaService } from "@medusajs/framework/utils"
import ProductList from "./models/product-list"
import ProductListItem from "./models/product-list-item"

class ProductListModuleService extends MedusaService({ ProductList, ProductListItem }) {}

export default ProductListModuleService
