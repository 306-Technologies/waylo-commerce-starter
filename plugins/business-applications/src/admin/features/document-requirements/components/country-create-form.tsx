import { standardSchemaResolver } from "@hookform/resolvers/standard-schema"
import { CountrySelect, RouteFocusModal, useRouteModal } from "@medusajs/dashboard/components"
import { Button, Heading, Text, toast } from "@medusajs/ui"
import { Field } from "@waylo-commerce/admin-ui"
import { Controller, useForm } from "react-hook-form"
import { useCreateDocumentRegion } from "../mutations"
import { CountryFormSchema, type CountryFormValues } from "../schemas/document-forms.schema"

export const CountryCreateForm = () => {
  const { handleSuccess } = useRouteModal()
  const create = useCreateDocumentRegion()
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CountryFormValues>({
    resolver: standardSchemaResolver(CountryFormSchema),
    defaultValues: { country_code: "" },
  })

  const onSubmit = handleSubmit(async (values) => {
    try {
      const { document_region } = await create.mutateAsync({ country_code: values.country_code })
      toast.success("Country created")
      handleSuccess(`/settings/document-requirements/${document_region.id}`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn't create country")
    }
  })

  return (
    <form noValidate onSubmit={onSubmit} className="flex h-full flex-col overflow-hidden">
      <RouteFocusModal.Header />
      <RouteFocusModal.Body className="flex flex-1 justify-center overflow-y-auto px-6 py-16">
        <div className="flex w-full max-w-[560px] flex-col gap-y-6">
          <div>
            <RouteFocusModal.Title asChild>
              <Heading level="h1">Create country</Heading>
            </RouteFocusModal.Title>
            <RouteFocusModal.Description asChild>
              <Text size="small" className="text-ui-fg-subtle">
                Choose a country, then add the documents businesses there upload.
              </Text>
            </RouteFocusModal.Description>
          </div>
          <Field label="Country" htmlFor="country_code" error={errors.country_code?.message} required>
            <Controller
              control={control}
              name="country_code"
              render={({ field }) => (
                <CountrySelect id="country_code" value={field.value} onChange={(value) => field.onChange(value ?? "")} />
              )}
            />
          </Field>
        </div>
      </RouteFocusModal.Body>
      <RouteFocusModal.Footer>
        <div className="flex items-center justify-end gap-x-2">
          <RouteFocusModal.Close asChild>
            <Button size="small" variant="secondary" type="button">
              Cancel
            </Button>
          </RouteFocusModal.Close>
          <Button size="small" type="submit" isLoading={create.isPending}>
            Create
          </Button>
        </div>
      </RouteFocusModal.Footer>
    </form>
  )
}
