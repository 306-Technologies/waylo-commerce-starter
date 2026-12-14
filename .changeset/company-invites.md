---
"@waylo-commerce/company": minor
"@waylo-commerce/types": minor
---

Invite employees by email. Staff invite from Add employee on the company page, and owners and admins from `POST /store/companies/me/invites`; the invitee accepts with a single-use link (`POST /store/company-invites/accept`) after signing in with that email, and joins with the invited role and the company's customer group. Invites can be resent (new link) or revoked. Emits `company-invite.created` and `company-invite.accepted`. Run `medusa db:migrate` for the `company_invite` table, set `STOREFRONT_URL`, and register a notification provider with the `email` channel and a `company-invite` template to send the emails.
