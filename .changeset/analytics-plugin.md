---
"@waylo-commerce/analytics": minor
"@waylo-commerce/preset": minor
"@waylo-commerce/access-control": minor
---

Add the analytics plugin, forked from Medusa Analytics Studio: sales reports, a dashboard, a live view and an optional read-only SQL editor in the admin, in the `analytics` and `analytics_sql` access areas. The preset registers it; the SQL editor stays off unless `ANALYTICS_SQL_DISABLED=false`. Run `medusa db:migrate` for its tables.
