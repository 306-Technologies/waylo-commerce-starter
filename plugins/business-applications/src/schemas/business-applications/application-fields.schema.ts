import { z } from "@medusajs/framework/zod"
import type { StoreApiComponents } from "@waylo-commerce/types"

const text = (max: number) => z.string().trim().max(max).optional()

export const BusinessApplicationFieldsSchema = z.strictObject({
  company_name: text(200),
  tax_id: text(60),
  license_number: text(60),
  license_expires_on: z.union([z.iso.date(), z.literal("")]).optional(),
  address_1: text(200),
  address_2: text(200),
  city: text(120),
  province: text(120),
  postal_code: text(20),
  phone: text(40),
  contact_first_name: text(120),
  contact_last_name: text(120),
}) satisfies z.ZodType<StoreApiComponents["schemas"]["BusinessApplicationFields"]>
