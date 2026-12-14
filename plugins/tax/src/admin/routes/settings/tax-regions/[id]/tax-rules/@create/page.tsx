import { RouteFocusModal } from "@medusajs/dashboard/components"
import { useParams } from "react-router-dom"
import { TaxRuleCreateForm } from "../../../../../../features/tax-rules/components/tax-rule-create-form"
import { useDefaultCurrency } from "../../../../../../features/tax-rules/queries"

const CreateTaxRulePage = () => {
  const { id = "" } = useParams()
  const currency = useDefaultCurrency(id)

  return (
    <RouteFocusModal>
      {currency.ready && <TaxRuleCreateForm taxRegionId={id} defaultCurrency={currency.currency} />}
    </RouteFocusModal>
  )
}

export default CreateTaxRulePage
