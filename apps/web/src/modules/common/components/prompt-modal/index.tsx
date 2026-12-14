import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  dialogButtonVariants,
} from "@waylo-commerce/ui/components/dialog"
import { useState } from "react"

export const PromptModal = ({
  title,
  description,
  handleAction,
  children,
  isLoading,
}: {
  title: string
  description: string
  handleAction: () => void
  children: React.ReactNode
  isLoading: boolean
}) => {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader className="pr-12">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose className={dialogButtonVariants({ variant: "secondary" })}>Cancel</DialogClose>
          <button
            type="button"
            disabled={isLoading}
            className={dialogButtonVariants()}
            onClick={async () => {
              await handleAction()
              setOpen(false)
            }}
          >
            {isLoading ? "Working…" : "Continue"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
