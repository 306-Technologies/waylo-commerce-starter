import { RouteDrawer } from "@medusajs/dashboard/components"
import { useParams } from "react-router-dom"
import { TaxRuleDrawer } from "../../../../../../../features/tax-rules/components/tax-rule-drawer"
import { useDefaultCurrency, useTaxRule } from "../../../../../../../features/tax-rules/queries"

const EditTaxRulePage = () => {
  const { id = "", rule_id = "" } = useParams()
  const currency = useDefaultCurrency(id)
  const rule = useTaxRule(rule_id)

  if (rule.error) {
    throw rule.error
  }

  return (
    <RouteDrawer>
      {rule.data && currency.ready && (
        <TaxRuleDrawer taxRegionId={id} rule={rule.data.tax_rule} defaultCurrency={currency.currency} />
      )}
    </RouteDrawer>
  )
}

export default EditTaxRulePage
