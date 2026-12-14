import { standardSchemaResolver } from "@hookform/resolvers/standard-schema"
import { RouteDrawer, useRouteModal } from "@medusajs/dashboard/components"
import { Button, toast } from "@medusajs/ui"
import { Callout } from "@waylo-commerce/admin-ui"
import { FormProvider, useForm } from "react-hook-form"
import { useSaveTaxRule } from "../mutations"
import { useTaxRegionForRules } from "../queries"
import { TaxRuleFormSchema, toFormValues, toTaxRuleBody, type TaxRuleFormValues } from "../schemas/tax-rule-form.schema"
import { providerNotice, type TaxRule } from "../types"
import {
  TaxRuleAmountsSection,
  TaxRuleDetailsSection,
  TaxRuleMethodSection,
  TaxRuleProductsSection,
} from "./tax-rule-sections"

// Editing a rule: the create form's sections stacked in a drawer, since the merchant already knows the rule.
// A saved rule keeps its currency; the default only fills it when the method is changed to one that needs one.
export const TaxRuleDrawer = ({
  taxRegionId,
  rule,
  defaultCurrency,
}: {
  taxRegionId: string
  rule: TaxRule
  defaultCurrency: string
}) => {
  const { handleSuccess } = useRouteModal()
  const save = useSaveTaxRule(taxRegionId, rule.id)
  const region = useTaxRegionForRules(taxRegionId)
  const notice = region.data ? providerNotice(region.data) : null
  const form = useForm<TaxRuleFormValues>({
    resolver: standardSchemaResolver(TaxRuleFormSchema),
    defaultValues: toFormValues(rule, defaultCurrency),
  })

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await save.mutateAsync(toTaxRuleBody(values))
      toast.success("Tax rule saved")
      handleSuccess()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn't save tax rule")
    }
  })

  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={onSubmit} className="flex h-full flex-col">
        <RouteDrawer.Header>
          <RouteDrawer.Title>Edit tax rule</RouteDrawer.Title>
        </RouteDrawer.Header>
        <RouteDrawer.Body className="flex flex-col gap-y-8 overflow-y-auto">
          {notice && <Callout title="This rule doesn't apply yet">{notice}</Callout>}
          <TaxRuleDetailsSection compact />
          <TaxRuleMethodSection />
          <TaxRuleAmountsSection />
          <TaxRuleProductsSection />
        </RouteDrawer.Body>
        <RouteDrawer.Footer>
          <RouteDrawer.Close asChild>
            <Button size="small" variant="secondary" type="button">
              Cancel
            </Button>
          </RouteDrawer.Close>
          <Button size="small" type="submit" isLoading={save.isPending}>
            Save
          </Button>
        </RouteDrawer.Footer>
      </form>
    </FormProvider>
  )
}
