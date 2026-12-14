---
"@waylo-commerce/preset": patch
---

Only a worker is refused without `REDIS_URL`. Medusa's one-off commands (`db:migrate`, `exec`, `user`) run in server mode, so a project without Redis couldn't migrate or create its admin user.
