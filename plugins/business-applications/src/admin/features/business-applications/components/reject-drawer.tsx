import { standardSchemaResolver } from "@hookform/resolvers/standard-schema"
import { RouteDrawer, useRouteModal } from "@medusajs/dashboard/components"
import { Button, Textarea, toast } from "@medusajs/ui"
import { Field } from "@waylo-commerce/admin-ui"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { useRejectBusinessApplication } from "../mutations"
import type { BusinessApplication } from "../types"

const RejectFormSchema = z.object({
  reason: z.string().trim().min(1, "Enter a reason").max(1000),
})

type RejectFormValues = z.infer<typeof RejectFormSchema>

export const RejectDrawer = ({ application }: { application: BusinessApplication }) => {
  const { handleSuccess } = useRouteModal()
  const reject = useRejectBusinessApplication(application.id)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RejectFormValues>({
    resolver: standardSchemaResolver(RejectFormSchema),
    defaultValues: { reason: "" },
  })

  const onSubmit = handleSubmit(async (values) => {
    try {
      await reject.mutateAsync({ reason: values.reason })
      toast.success("Application rejected")
      handleSuccess(`/business-applications/${application.id}`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn't reject the application")
    }
  })

  return (
    <form noValidate onSubmit={onSubmit} className="flex h-full flex-col">
      <RouteDrawer.Header>
        <RouteDrawer.Title>Reject application</RouteDrawer.Title>
      </RouteDrawer.Header>
      <RouteDrawer.Body className="flex flex-col gap-y-6 overflow-y-auto">
        <Field label="Reason" hint="The applicant sees this and can apply again." error={errors.reason?.message} required>
          <Textarea rows={5} {...register("reason")} />
        </Field>
      </RouteDrawer.Body>
      <RouteDrawer.Footer>
        <div className="flex items-center justify-end gap-x-2">
          <RouteDrawer.Close asChild>
            <Button size="small" variant="secondary" type="button">
              Cancel
            </Button>
          </RouteDrawer.Close>
          <Button size="small" variant="danger" type="submit" isLoading={reject.isPending}>
            Reject
          </Button>
        </div>
      </RouteDrawer.Footer>
    </form>
  )
}
