import { standardSchemaResolver } from "@hookform/resolvers/standard-schema"
import { RouteDrawer, useRouteModal } from "@medusajs/dashboard/components"
import { Button, Input, toast } from "@medusajs/ui"
import { Field, SwitchBox } from "@waylo-commerce/admin-ui"
import { Controller, useForm } from "react-hook-form"
import { useCreateDocumentRequirement, useUpdateDocumentRequirement } from "../mutations"
import {
  RequirementFormSchema,
  type RequirementFormValues,
  toCode,
  toRequirementBody,
  toRequirementFormValues,
} from "../schemas/document-forms.schema"
import type { DocumentRegion, DocumentRequirement } from "../types"

export const RequirementDrawer = ({
  region,
  requirement,
}: {
  region: DocumentRegion
  requirement?: DocumentRequirement
}) => {
  const { handleSuccess } = useRouteModal()
  const create = useCreateDocumentRequirement(region.id)
  const update = useUpdateDocumentRequirement(requirement?.id ?? "")
  const {
    register,
    control,
    setValue,
    getFieldState,
    handleSubmit,
    formState: { errors },
  } = useForm<RequirementFormValues>({
    resolver: standardSchemaResolver(RequirementFormSchema),
    defaultValues: toRequirementFormValues(requirement),
  })

  const onSubmit = handleSubmit(async (values) => {
    try {
      if (requirement) {
        await update.mutateAsync(toRequirementBody(values))
      } else {
        await create.mutateAsync(toRequirementBody(values))
      }
      toast.success("Document saved")
      handleSuccess(`/settings/document-requirements/${region.id}`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn't save document")
    }
  })

  const name = register("name", {
    onChange: (event: { target: { value: string } }) => {
      if (!requirement && !getFieldState("code").isDirty) {
        setValue("code", toCode(event.target.value))
      }
    },
  })

  return (
    <form noValidate onSubmit={onSubmit} className="flex h-full flex-col">
      <RouteDrawer.Header>
        <RouteDrawer.Title>{requirement ? "Edit document" : "Add document"}</RouteDrawer.Title>
      </RouteDrawer.Header>
      <RouteDrawer.Body className="flex flex-col gap-y-6 overflow-y-auto">
        <Field label="Name" error={errors.name?.message} required>
          <Input placeholder="Sales tax license" {...name} />
        </Field>
        <Field
          label="Code"
          hint={region.parent_id ? "Use a country document's code to replace it here." : undefined}
          error={errors.code?.message}
          required
        >
          <Input className="font-mono" {...register("code")} />
        </Field>
        <Controller
          control={control}
          name="needs_back"
          render={({ field }) => (
            <SwitchBox
              id="needs_back"
              label="Front and back"
              description="Applicants upload both sides, as for a driver's license."
              checked={field.value}
              onCheckedChange={field.onChange}
            />
          )}
        />
        <Controller
          control={control}
          name="is_required"
          render={({ field }) => (
            <SwitchBox
              id="is_required"
              label="Required"
              description="Applications can't be submitted without it."
              checked={field.value}
              onCheckedChange={field.onChange}
            />
          )}
        />
      </RouteDrawer.Body>
      <RouteDrawer.Footer>
        <div className="flex items-center justify-end gap-x-2">
          <RouteDrawer.Close asChild>
            <Button size="small" variant="secondary" type="button">
              Cancel
            </Button>
          </RouteDrawer.Close>
          <Button size="small" type="submit" isLoading={create.isPending || update.isPending}>
            Save
          </Button>
        </div>
      </RouteDrawer.Footer>
    </form>
  )
}
