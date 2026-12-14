import { Button } from "@waylo-commerce/ui/components/button"
import { Input } from "@waylo-commerce/ui/components/input"
import { Label } from "@waylo-commerce/ui/components/label"
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@waylo-commerce/ui/components/sheet"
import { toast } from "@waylo-commerce/ui/components/toaster"
import { BookmarkIcon } from "lucide-react"
import { type FormEvent, useId, useState } from "react"

import { saveCurrentCart } from "@/lib/data/saved-carts"

const FOCUS = "outline-none focus-visible:shadow-focus"

/** "Save for later" on the cart: names the cart in a side sheet and puts it aside. */
const SaveCartButton = ({ disabled }: { disabled: boolean }) => {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const trimmed = name.trim()

  const handleOpenChange = (next: boolean) => {
    if (isSaving) {
      return
    }
    setOpen(next)
    if (!next) {
      setName("")
    }
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!trimmed) {
      return
    }
    setIsSaving(true)
    try {
      await saveCurrentCart(trimmed)
      toast.success(`Saved "${trimmed}". Find it under Saved carts in your account.`)
      setOpen(false)
      setName("")
    } catch {
      toast.error("Couldn't save the cart. Try again.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={disabled}
        className={`inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS}`}
        data-testid="save-cart-button"
      >
        <BookmarkIcon aria-hidden size={15} />
        Save for later
      </button>

      <Sheet open={open} onOpenChange={handleOpenChange}>
        <SheetContent data-testid="save-cart-sheet">
          <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
            <SheetHeader>
              <SheetTitle className="font-display text-xl uppercase">Save this cart</SheetTitle>
              <SheetDescription className="text-ui text-muted-foreground">
                Keep these items under a name, add to them over time and check out later. You’ll start a new
                cart.
              </SheetDescription>
            </SheetHeader>

            <SheetBody className="flex flex-col gap-4 overflow-y-auto">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor={`${id}-name`} size="small" weight="plus">
                  Cart name
                </Label>
                <Input
                  id={`${id}-name`}
                  name="name"
                  required
                  autoFocus
                  maxLength={120}
                  placeholder="For example, Monthly restock"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  data-testid="save-cart-name-input"
                />
              </div>
              <p className="flex items-start gap-2.5 rounded-xl bg-muted px-3.5 py-3 text-ui text-muted-foreground">
                <BookmarkIcon aria-hidden size={15} className="mt-0.5 shrink-0" />
                Find it under Saved carts in your account, where you can open it again or share it with your
                company.
              </p>
            </SheetBody>

            <SheetFooter>
              <SheetClose asChild>
                <Button type="button" variant="secondary" size="large" disabled={isSaving}>
                  Cancel
                </Button>
              </SheetClose>
              <Button
                type="submit"
                size="large"
                isLoading={isSaving}
                disabled={!trimmed}
                data-testid="save-cart-submit"
              >
                Save cart
              </Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>
    </>
  )
}

export default SaveCartButton
