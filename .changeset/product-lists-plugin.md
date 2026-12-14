---
"@waylo-commerce/product-lists": minor
"@waylo-commerce/catalog-rules": patch
"@waylo-commerce/preset": minor
"@waylo-commerce/types": minor
---

Add the product lists plugin: buyers keep named lists of products with default quantities, share them with their company, add a whole list or some of its items to the cart, and copy a colleague's shared list (`/store/product-lists`). Merchants see a customer's lists on the customer page (`GET /admin/customers/:id/product-lists`). Catalog rules gate the new routes like the catalog, and add to cart like carts. Run `medusa db:migrate` for the `product_list` and `product_list_item` tables.
