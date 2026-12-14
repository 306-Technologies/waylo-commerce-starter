import { sdk } from "../../lib/sdk"
import type { RegionCurrency, StoreCurrency } from "./default-currency"
import type {
  CreateTaxRule,
  TargetOption,
  TaxRegionSummary,
  TaxRule,
  TaxRuleFields,
  TaxRuleList,
  TaxRuleMeasure,
} from "./types"

export const taxRulesApi = {
  list: (taxRegionId: string) =>
    sdk.client.fetch<TaxRuleList>("/admin/tax-rules", { query: { tax_region_id: taxRegionId, limit: 200 } }),
  retrieve: (id: string) => sdk.client.fetch<{ tax_rule: TaxRule }>(`/admin/tax-rules/${encodeURIComponent(id)}`),
  create: (body: CreateTaxRule) =>
    sdk.client.fetch<{ tax_rule: TaxRule }>("/admin/tax-rules", { method: "POST", body }),
  update: (id: string, body: TaxRuleFields) =>
    sdk.client.fetch<{ tax_rule: TaxRule }>(`/admin/tax-rules/${encodeURIComponent(id)}`, { method: "POST", body }),
  remove: (id: string) => sdk.client.fetch(`/admin/tax-rules/${encodeURIComponent(id)}`, { method: "DELETE" }),
}

const LIMIT = 200

async function listAll<T>(page: (offset: number) => Promise<{ items: T[]; count: number }>): Promise<T[]> {
  const all: T[] = []
  for (;;) {
    const { items, count } = await page(all.length)
    all.push(...items)
    if (!items.length || all.length >= count) {
      return all
    }
  }
}

export const targetsApi = {
  productsWithMeasure: (measure: TaxRuleMeasure): Promise<TargetOption[]> =>
    listAll(async (offset) => {
      const { products, count } = await sdk.client.fetch<{ products: { id: string; title: string }[]; count: number }>(
        "/admin/tax-rule-products",
        { query: { measure, limit: LIMIT, offset } }
      )
      return { items: products.map((product) => ({ id: product.id, label: product.title })), count }
    }),
  productTypes: (): Promise<TargetOption[]> =>
    listAll(async (offset) => {
      const { product_types, count } = await sdk.admin.productType.list({ limit: LIMIT, offset, fields: "id,value" })
      return { items: product_types.map((type) => ({ id: type.id, label: type.value })), count }
    }),
  categories: (): Promise<TargetOption[]> =>
    listAll(async (offset) => {
      const { product_categories, count } = await sdk.admin.productCategory.list({
        limit: LIMIT,
        offset,
        fields: "id,name",
      })
      return { items: product_categories.map((category) => ({ id: category.id, label: category.name })), count }
    }),
  tags: (): Promise<TargetOption[]> =>
    listAll(async (offset) => {
      const { product_tags, count } = await sdk.admin.productTag.list({ limit: LIMIT, offset, fields: "id,value" })
      return { items: product_tags.map((tag) => ({ id: tag.id, label: tag.value })), count }
    }),
  currencies: async (): Promise<StoreCurrency[]> => {
    const { stores } = await sdk.admin.store.list({
      fields: "supported_currencies.currency_code,supported_currencies.is_default",
    })
    return (stores[0]?.supported_currencies ?? []).map((currency) => ({
      code: currency.currency_code,
      is_default: currency.is_default,
    }))
  },
  regionCurrencies: (): Promise<RegionCurrency[]> =>
    listAll(async (offset) => {
      const { regions, count } = await sdk.admin.region.list({
        limit: LIMIT,
        offset,
        fields: "currency_code,countries.iso_2",
      })
      return {
        items: regions.map((region) => ({
          currency_code: region.currency_code,
          countries: (region.countries ?? []).flatMap((country) => (country.iso_2 ? [country.iso_2] : [])),
        })),
        count,
      }
    }),
  taxRegion: async (id: string): Promise<TaxRegionSummary> => {
    const { tax_region } = await sdk.admin.taxRegion.retrieve(id, {
      fields: "id,country_code,province_code,provider_id,parent_id,parent.provider_id",
    })
    const isProvince = Boolean(tax_region.parent_id)
    return {
      id: tax_region.id,
      country_code: tax_region.country_code,
      province_code: tax_region.province_code,
      provider_id: tax_region.provider_id,
      is_province: isProvince,
      // Medusa calculates a state or province with its country's provider, whatever the province region says.
      effective_provider_id: isProvince ? (tax_region.parent?.provider_id ?? null) : tax_region.provider_id,
    }
  },
}
