---
"@waylo-commerce/business-applications": minor
"@waylo-commerce/access-control": minor
"@waylo-commerce/preset": minor
"@waylo-commerce/types": minor
---

Add the business applications plugin with document requirements: merchants set the documents a business uploads to apply for an account per country, and add or override them per state or province (`/admin/document-regions`, `/admin/document-requirements`). Applicants get the documents for their country and state from `GET /store/document-requirements`. New access area `document_requirements`. Run `medusa db:migrate` for the `document_region` and `document_requirement` tables.
