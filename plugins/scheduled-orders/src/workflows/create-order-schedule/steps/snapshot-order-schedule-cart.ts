import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { getCompanyMembership } from "@waylo-commerce/company/membership"
import type {
  OrderScheduleAddress,
  OrderScheduleFrequency,
  OrderScheduleItem,
} from "../../../modules/order-schedule/types"
import { assertCanSchedule } from "../../../order-schedules/access"
import { assertScheduleDates } from "../../../order-schedules/schedule-rules"

export type SnapshotOrderScheduleCartInput = {
  cart_id: string
  customer_id: string
  name: string
  frequency: OrderScheduleFrequency
  next_run_at: string
  ends_at?: string | null
}

export type NewOrderSchedule = {
  customer_id: string
  company_id: string | null
  name: string
  region_id: string
  sales_channel_id: string
  currency_code: string
  items: OrderScheduleItem[]
  shipping_address: OrderScheduleAddress | null
  billing_address: OrderScheduleAddress | null
  shipping_option_id: string | null
  frequency: OrderScheduleFrequency
  starts_at: string
  next_run_at: string
  ends_at: string | null
}

type AddressRow = {
  first_name: string | null
  last_name: string | null
  company: string | null
  address_1: string | null
  address_2: string | null
  city: string | null
  province: string | null
  postal_code: string | null
  country_code: string | null
  phone: string | null
} | null

type CartRow = {
  id: string
  customer_id: string | null
  region_id: string | null
  sales_channel_id: string | null
  currency_code: string
  completed_at: Date | string | null
  items: { variant_id: string | null; quantity: number | string }[] | null
  shipping_address: AddressRow
  billing_address: AddressRow
  shipping_methods: { shipping_option_id: string | null }[] | null
}

const ADDRESS_FIELDS = [
  "first_name",
  "last_name",
  "company",
  "address_1",
  "address_2",
  "city",
  "province",
  "postal_code",
  "country_code",
  "phone",
]

// An address a cart can be created with again: it needs a street and a country.
export function toScheduleAddress(address: AddressRow): OrderScheduleAddress | null {
  if (!address?.address_1 || !address.country_code) {
    return null
  }
  return {
    first_name: address.first_name,
    last_name: address.last_name,
    company: address.company,
    address_1: address.address_1,
    address_2: address.address_2,
    city: address.city,
    province: address.province,
    postal_code: address.postal_code,
    country_code: address.country_code,
    phone: address.phone,
  }
}

// Copies what a run needs to build the cart again. Prices are not copied: each run prices its own cart.
export const snapshotOrderScheduleCartStep = createStep(
  "snapshot-order-schedule-cart",
  async (input: SnapshotOrderScheduleCartInput, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const [{ data }, membership] = await Promise.all([
      query.graph({
        entity: "cart",
        fields: [
          "id",
          "customer_id",
          "region_id",
          "sales_channel_id",
          "currency_code",
          "completed_at",
          "items.variant_id",
          "items.quantity",
          "shipping_methods.shipping_option_id",
          ...ADDRESS_FIELDS.map((field) => `shipping_address.${field}`),
          ...ADDRESS_FIELDS.map((field) => `billing_address.${field}`),
        ],
        filters: { id: input.cart_id },
      }),
      getCompanyMembership(container, input.customer_id),
    ])
    const [cart]: CartRow[] = data
    if (!cart || cart.customer_id !== input.customer_id || cart.completed_at || !cart.region_id || !cart.sales_channel_id) {
      throw new MedusaError(MedusaError.Types.NOT_FOUND, `Cart with id ${input.cart_id} was not found`)
    }
    assertCanSchedule(membership)
    const ends_at = input.ends_at ?? null
    assertScheduleDates({ next_run_at: input.next_run_at, ends_at }, new Date())
    const items = (cart.items ?? []).flatMap((item) =>
      item.variant_id ? [{ variant_id: item.variant_id, quantity: Number(item.quantity) }] : []
    )
    if (!items.length) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, "A cart with no items can't be scheduled")
    }
    const [shippingMethod] = cart.shipping_methods ?? []
    return new StepResponse<NewOrderSchedule>({
      customer_id: input.customer_id,
      company_id: membership?.status === "active" ? membership.company_id : null,
      name: input.name,
      region_id: cart.region_id,
      sales_channel_id: cart.sales_channel_id,
      currency_code: cart.currency_code,
      items,
      shipping_address: toScheduleAddress(cart.shipping_address),
      billing_address: toScheduleAddress(cart.billing_address),
      shipping_option_id: shippingMethod?.shipping_option_id ?? null,
      frequency: input.frequency,
      starts_at: input.next_run_at,
      next_run_at: input.next_run_at,
      ends_at,
    })
  }
)
