---
"@waylo-commerce/tax": patch
---

Split the create tax rule form into four steps, with the chosen method's amounts entered in a data grid on their own Amounts step. New rules start in the currency of the region selling to the tax region's country, then the store's default currency. The create form and edit drawer say when the tax region doesn't use the Waylo Commerce tax rules provider.
