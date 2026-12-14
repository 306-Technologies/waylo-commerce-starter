---
"@waylo-commerce/scheduled-orders": minor
"@waylo-commerce/preset": minor
"@waylo-commerce/types": minor
"@waylo-commerce/access-control": minor
"@waylo-commerce/catalog-rules": patch
---

Add the scheduled orders plugin: buyers schedule their cart to be ordered on a later date, once or on repeat (`/store/order-schedules`). Each run builds a new cart and pays it by invoice when the company has active net terms; otherwise the cart waits for the buyer to finish checkout and they are emailed when an email provider is set up. Staff can list, pause, resume and cancel schedules through `/admin/order-schedules`. Run `medusa db:migrate` for the `order_schedule` and `order_schedule_run` tables. Set `ORDER_SCHEDULES_RUN=false` to stop the job placing orders.
