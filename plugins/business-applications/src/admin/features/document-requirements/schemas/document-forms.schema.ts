import { z } from "zod"
import type { DocumentRequirement, DocumentRequirementFields } from "../types"

export const CountryFormSchema = z.object({
  country_code: z.string().length(2, "Choose a country"),
})

export type CountryFormValues = z.infer<typeof CountryFormSchema>

export const provinceFormSchema = (countryCode: string) =>
  z.object({
    province_code: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z]{2}-[a-z0-9]{1,3}$/, "Enter an ISO code such as US-IN")
      .refine((code) => code.startsWith(`${countryCode}-`), {
        message: `Start the code with ${countryCode.toUpperCase()}-`,
      }),
  })

export type ProvinceFormValues = z.infer<ReturnType<typeof provinceFormSchema>>

export const RequirementFormSchema = z.object({
  name: z.string().trim().min(1, "Enter a name").max(120),
  code: z
    .string()
    .trim()
    .min(1, "Enter a code")
    .max(60)
    .regex(/^[a-z0-9_]+$/, "Use lowercase letters, digits and _"),
  needs_back: z.boolean(),
  is_required: z.boolean(),
})

export type RequirementFormValues = z.infer<typeof RequirementFormSchema>

export const toCode = (name: string): string =>
  name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 60)

export const toRequirementFormValues = (requirement?: DocumentRequirement): RequirementFormValues => ({
  name: requirement?.name ?? "",
  code: requirement?.code ?? "",
  needs_back: requirement?.needs_back ?? false,
  is_required: requirement?.is_required ?? true,
})

export const toRequirementBody = (values: RequirementFormValues): DocumentRequirementFields => ({
  name: values.name,
  code: values.code,
  needs_back: values.needs_back,
  is_required: values.is_required,
})
