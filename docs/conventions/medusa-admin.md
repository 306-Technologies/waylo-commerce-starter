# Medusa admin UI patterns

The visual and interaction patterns every admin screen follows. `admin.md` covers where files go and the rules the dashboard enforces; this file covers what a screen looks like and how it behaves. When the two disagree, `admin.md` wins.

Copy an existing screen before inventing one. Reference screens: the companies list and detail (`plugins/company`), the automations pages (`plugins/automation`), Settings > Product Attributes (`plugins/product-attributes`).

## Building blocks
Use these in this order, and add to `@waylo-commerce/admin-ui` only when none fits:
1. `@medusajs/dashboard/components`: `LayoutComposer`, `RouteDrawer`, `RouteFocusModal`, `useRouteModal`, `ActionMenu`, `SectionRow`, `NoRecords`.
2. `@waylo-commerce/admin-ui`: `ConfigurableDataTable`, `PageHeader`, `Field`, `SwitchBox`, `FormSection`, `Callout`, `EmptyState`, inputs (`Combobox`, `ChipInput`, `HandleInput`, `PercentageInput`).
3. `@medusajs/ui` primitives: `Container`, `Heading`, `Text`, `Button`, `Badge`, `StatusBadge`, `Input`, `Select`, `Switch`, `DatePicker`, `Tooltip`, `Copy`, `toast`, `usePrompt`.

Icons come from `@medusajs/icons` only.

## Page anatomy
- **List page:** `LayoutComposer` `core:single-column` with one `ConfigurableDataTable` entry. The table carries the heading, the search, the filters, the column menu and the header actions. Render `<Outlet />` after the table so `@create` can mount.
- **Detail page:** `LayoutComposer` `core:two-column`. The main column holds the record's general section first and then its lists. The side column holds short facts such as status, owner, addresses and settings.
- **Settings page:** the same as a list page, under `routes/settings/<name>`, with a `nested` route config only when it belongs to a core section.
- `defineRouteConfig` labels are sentence case nouns ("Saved lists", not "Saved Lists"). Give an icon only to sidebar entries.
- Loading a detail page shows `Container` + `Text size="small" className="text-ui-fg-subtle"` "Loading…". An error shows "Couldn't load <record>." in `text-ui-fg-error`. A missing record throws, so the route error boundary renders the 404.

## Sections
- Every section is `<Container className="divide-y p-0">`.
- **Header row:** `flex items-center justify-between px-6 py-4`. It holds `Heading level="h2"`, an optional `StatusBadge` or `Badge` after the title (`gap-x-3`), and an `ActionMenu` on the right. On a detail page the general section's title is the record name at `Heading` level `h1`.
- Section actions go in the `ActionMenu`, even when there is only one. Group them, with a separator before destructive actions: `[{ actions: [edit, …] }, { actions: [delete] }]`. Menu items open `@` child routes with `to: "edit"`, never local state.
- Use `PageHeader size="small"` when a section needs a description line under the title.
- **Key/value rows** are `SectionRow`: title is a short sentence-case noun, and the value falls back to `-`. Links in a value are `text-ui-fg-interactive hover:text-ui-fg-interactive-hover`.
- **Lists inside a section** are rows of `px-6 py-4` (`py-3` when dense) under the header's divider, or a `ConfigurableDataTable` without a page heading when the list pages or searches.
- **Empty section:** `NoRecords` with title "No <records>" and message "There are no <records> to display.", plus an action only when there is a next step.

## Tables
- Every list is a `ConfigurableDataTable` with a table adapter and a `GET /admin/views/<entity>/columns` route (`admin.md`). Don't hand-build tables or use `DataTable` directly for new lists.
- Column headers are sentence case. Empty cells are `-`. IDs and codes use `Text size="small" className="font-mono text-ui-fg-subtle"`. Numbers use `tabular-nums`, right-aligned when they are compared down a column.
- Status cells use `StatusBadge`. Tags and counts use `Badge size="2xsmall"`.
- Dates go through `formatDateAndTime` from `@waylo-commerce/utils`.
- Rows open the detail page through the adapter's `getRowHref`. A row actions column is a transparent small `IconButton` with `EllipsisHorizontal`, or an `ActionMenu`, inside `<div className="flex justify-end">`, and it stops click propagation.
- Header actions are `Button size="small" variant="secondary"` with a short verb ("Create", "Import", "Export"). Only the single main action of a page may be `primary`.
- Filters are `select` filters of fixed options and date filters. The empty-with-filters message is "No results" / "Try changing the filters or search query."

## Forms
- **Create:** an `@create` child route rendering `RouteFocusModal`. Center the body at `max-w-3xl`, with a `Heading` and a one-line `Text className="text-ui-fg-subtle"` above the fields.
- **Edit:** an `@edit` (or `@edit-<part>`) child route rendering `RouteDrawer`, titled "Edit <record>".
- Use react-hook-form with `standardSchemaResolver` from `@hookform/resolvers/standard-schema`. The schema lives in `features/<feature>/schemas/`, written with Zod from `@medusajs/framework/zod`. Don't use `zodResolver`: it doesn't read Zod 4 errors and invalid submits fail silently.
- Fields:
  - Use `Field` from `@waylo-commerce/admin-ui`: a `Label size="small" weight="plus"`, the control, an optional hint (`Text size="small"` subtle) and the error (`text-ui-fg-error`).
  - Fields stack with `gap-y-4`. In a focus modal, pair short fields in `grid grid-cols-1 gap-4 md:grid-cols-2`.
  - Booleans use `SwitchBox`, not a bare `Switch`. Dates use `DatePicker`. Fixed choices use `Select`, and options from the API use `Combobox`.
  - Labels are short nouns with no colon. Mark optional fields "(optional)"; don't mark required ones.
- The footer is `RouteDrawer.Footer` or `RouteFocusModal.Footer`, right-aligned with `gap-x-2`: `Cancel` (`size="small" variant="secondary"`, wrapped in `.Close asChild`), then the submit button (`size="small"`, `isLoading={isPending}`). The submit label is "Save" for edits, "Create" for creates, or the action's verb.
- On success: `toast.success("<Record> saved" | "<Record> created" | "<Record> deleted")`, then `handleSuccess()`. On failure: `toast.error(error instanceof Error ? error.message : "Couldn't <verb> the <record>")`. Toasts are fired in the component that called the mutation, not inside the mutation hook.

## Confirmations
Every destructive or access-changing action asks first with `usePrompt`:
- The title is the action as a question: "Delete <name>?", "Cancel this schedule?".
- The description is one sentence on what changes and what can't be undone.
- Labels: `confirmText` is the verb ("Delete", "Cancel schedule"), and `cancelText` is "Cancel".

## Status colours
One mapping per status set, in the feature's `<entity>-status-badge.tsx`. Use these colours only:

| Colour | Meaning |
|---|---|
| `green` | Active, completed, succeeded |
| `orange` | Pending, paused, needs attention |
| `red` | Failed, rejected, suspended |
| `blue` | Running, scheduled, in progress |
| `grey` | Draft, canceled, expired, inactive |

The label is sentence case, with underscores replaced by spaces.

## Spacing, type and colour
- Padding: `px-6 py-4` for headers, rows and content blocks. Stacks of sections use `flex flex-col gap-y-3`. Use `gap-x-2` between inline controls.
- Type: use `Text size="small"` for body text, `weight="plus"` for labels and row titles, `leading="compact"` in rows, and `size="xsmall"` for meta.
- Headings: `h1` once per page, for the page or record title. `h2` for sections. `h3` only inside a section.
- Colour comes from the `ui-*` tokens only: `text-ui-fg-subtle` for secondary text, `text-ui-fg-muted` for meta and timestamps, `text-ui-fg-error` for errors, `bg-ui-bg-component` for inner cards, `bg-ui-bg-base-hover` for clickable rows. Never use raw Tailwind colours (`bg-green-500`) or hex values. They break dark mode.
- Buttons are `size="small"` everywhere except the login screen.

## Widgets on core pages
- `({ data }: DetailWidgetProps<AdminX>)`, rendered in `<Container className="divide-y p-0">` with the section header pattern above.
- Return `null` when the widget doesn't apply to the record. Don't show a "not applicable" card.
- A widget shows or edits that record's data only (`admin.md`).
- Never hide or replace core tables with DOM queries.

## Copy
- Write in sentence case everywhere: titles, labels, buttons, table headers, menu items.
- Say "Waylo Commerce", never "Medusa".
- Error text: "Couldn't load <records>." Loading text: "Loading…". Empty state: "No <records>".
- Don't put `console.*` in admin code. Report errors with `toast.error`.
