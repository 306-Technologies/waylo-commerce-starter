---
"@waylo-commerce/business-applications": minor
"@waylo-commerce/access-control": minor
"@waylo-commerce/types": minor
---

Review business applications in the admin API (`/admin/business-applications`): list and read them with their fields, documents (and what was read from each) and signature, download each file, then approve or reject. Approving creates the business account: an active company with the applicant as owner and their address as the default billing address. Emits `business-application.approved` and `business-application.rejected`. New access area `business_applications`.
