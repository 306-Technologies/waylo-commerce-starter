# plugins/product-lists: buyer product lists

Owns the `productList` module: `product_list` (`customer_id`, `company_id` nullable, `name`, `shared`) and `product_list_item` (`list_id`, `variant_id`, `product_id`, `quantity`, `note`; one row per list and variant). Contract: the `Product Lists` tag in `docs/specs/openapi/store.yaml` and `admin.yaml`.

## Rules
- Who sees what is one pure function, `productListRole` (`product-lists/access.ts`), the same rule as saved carts: the owner always; a colleague only while `shared` is true and they are an active employee of the company it was shared in. Anything else is 404.
- Sharing, and a colleague adding items, adding the list to their cart or copying it, need `shop` in an active company (403 with the company plugin's codes). Only the owner renames, shares, deletes, or changes and removes items.
- Adding a variant already in the list sets its quantity; it never makes a second line (`planItemChanges`, `product-lists/items.ts`). A list holds up to 500 items.
- Add to cart goes through native `addToCartWorkflow` once, so prices, stock, quantity rules and the approval lock apply. Variants no longer sold in the cart's sales channel come back as `unavailable` and the rest are added (`planCartAdd`); any other failure adds nothing.
- `variant_id` and `product_id` are plain columns. The read-only link (`links/product-list-item-variant.ts`) lets `query.graph` read `product_variant.*` from an item; a deleted variant reads as null and shows as unavailable. Rows of deleted variants stay *(verify whether a cleanup subscriber is wanted)*.
- Deleting a list soft deletes it and, through the model cascade, its items.
- `catalog-rules` gates `/store/product-lists*` like the catalog (sign-in under `login_to_view`) and the add to cart route like carts (catalog-only mode).
- Merchants read a customer's lists, private ones included, at `GET /admin/customers/:id/product-lists` (`customers` area), shown by a widget in the `customer.details` zone.
- No events yet.
