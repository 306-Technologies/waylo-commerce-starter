---
"@waylo-commerce/business-applications": minor
"@waylo-commerce/types": minor
---

Let a signed-in customer apply for a business account (`/store/business-applications`): start a draft for their country and state, upload each side of the documents it asks for (stored privately), have empty fields filled from what the documents say (Waylo AI, with a mock behind `BUSINESS_APPLICATIONS_DOCUMENT_PARSER=mock`), correct them, sign, and submit. Submitting checks every required upload, the required fields and the signature, and emits `business-application.submitted`. Run `medusa db:migrate` for the `business_application` and `application_document` tables.
