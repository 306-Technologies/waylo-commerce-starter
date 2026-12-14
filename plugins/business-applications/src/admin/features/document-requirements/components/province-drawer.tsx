import { standardSchemaResolver } from "@hookform/resolvers/standard-schema"
import { RouteDrawer, useRouteModal } from "@medusajs/dashboard/components"
import { Button, Input, toast } from "@medusajs/ui"
import { Field } from "@waylo-commerce/admin-ui"
import { useMemo } from "react"
import { useForm } from "react-hook-form"
import { useCreateDocumentRegion } from "../mutations"
import { provinceFormSchema, type ProvinceFormValues } from "../schemas/document-forms.schema"
import { type DocumentRegion, regionName } from "../types"

export const ProvinceDrawer = ({ country }: { country: DocumentRegion }) => {
  const { handleSuccess } = useRouteModal()
  const create = useCreateDocumentRegion()
  const schema = useMemo(() => provinceFormSchema(country.country_code), [country.country_code])
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProvinceFormValues>({
    resolver: standardSchemaResolver(schema),
    defaultValues: { province_code: `${country.country_code.toUpperCase()}-` },
  })

  const onSubmit = handleSubmit(async (values) => {
    try {
      const { document_region } = await create.mutateAsync({
        country_code: country.country_code,
        province_code: values.province_code,
      })
      toast.success("State or province created")
      handleSuccess(`/settings/document-requirements/${document_region.id}`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn't create state or province")
    }
  })

  return (
    <form noValidate onSubmit={onSubmit} className="flex h-full flex-col">
      <RouteDrawer.Header>
        <RouteDrawer.Title>Add state or province to {regionName(country)}</RouteDrawer.Title>
      </RouteDrawer.Header>
      <RouteDrawer.Body className="flex flex-col gap-y-6 overflow-y-auto">
        <Field
          label="Code"
          hint="ISO 3166-2, for example US-IN for Indiana."
          error={errors.province_code?.message}
          required
        >
          <Input {...register("province_code")} />
        </Field>
      </RouteDrawer.Body>
      <RouteDrawer.Footer>
        <div className="flex items-center justify-end gap-x-2">
          <RouteDrawer.Close asChild>
            <Button size="small" variant="secondary" type="button">
              Cancel
            </Button>
          </RouteDrawer.Close>
          <Button size="small" type="submit" isLoading={create.isPending}>
            Create
          </Button>
        </div>
      </RouteDrawer.Footer>
    </form>
  )
}
