import { getFormattedCountry } from "@medusajs/dashboard/lib"
import { ActionMenu, SectionRow } from "@medusajs/dashboard/components"
import { Trash } from "@medusajs/icons"
import { Container, Heading, toast, usePrompt } from "@medusajs/ui"
import { formatDateAndTime } from "@waylo-commerce/utils"
import { useNavigate } from "react-router-dom"
import { useDeleteDocumentRegion } from "../mutations"
import { type DocumentRegion, isProvince, regionName } from "../types"

export const RegionGeneralSection = ({ region }: { region: DocumentRegion }) => {
  const navigate = useNavigate()
  const prompt = usePrompt()
  const remove = useDeleteDocumentRegion(region.id)
  const province = isProvince(region)

  const onDelete = async () => {
    const confirmed = await prompt({
      title: `Delete ${regionName(region)}?`,
      description: province
        ? "Its documents are deleted. Applicants there get the country's documents only."
        : "Its documents and its states or provinces are deleted. Applicants there upload nothing.",
      confirmText: "Delete",
      cancelText: "Cancel",
    })
    if (!confirmed) {
      return
    }
    try {
      await remove.mutateAsync()
      toast.success(province ? "State or province deleted" : "Country deleted")
      navigate(
        province && region.parent_id
          ? `/settings/document-requirements/${region.parent_id}`
          : "/settings/document-requirements",
        { replace: true }
      )
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn't delete")
    }
  }

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <Heading level="h1">{regionName(region)}</Heading>
        <ActionMenu groups={[{ actions: [{ icon: <Trash />, label: "Delete", onClick: onDelete }] }]} />
      </div>
      <SectionRow title="Country" value={getFormattedCountry(region.country_code)} />
      {province && <SectionRow title="State or province" value={region.province_code?.toUpperCase() ?? "-"} />}
      <SectionRow title="Updated" value={formatDateAndTime(region.updated_at)} />
    </Container>
  )
}
