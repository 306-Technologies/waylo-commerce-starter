import { Combobox } from "@medusajs/dashboard/components";
import { Button, Input, Select, Text } from "@medusajs/ui";
import {
  Callout,
  ChoiceCards,
  createDataGridHelper,
  DataGrid,
  Field,
  FormSection,
  SummaryCard,
} from "@waylo-commerce/admin-ui";
import { useMemo } from "react";
import {
  Controller,
  type FieldPath,
  useFieldArray,
  useFormContext,
  useWatch,
} from "react-hook-form";
import { describeExample, describeTaxRule, formAmounts } from "../describe";
import { useMeasuredProducts, useRuleTargets } from "../queries";
import {
  MEASURES,
  METHODS,
  type TaxRuleFormValues,
  type TaxRuleScope,
} from "../schemas/tax-rule-form.schema";
import type { TargetOption } from "../types";

// The parts of the tax rule form, shared by the create steps and the edit drawer.
// `compact` lays them out for the narrow drawer.

type SectionProps = { compact?: boolean };

const SCOPES: { value: TaxRuleScope; label: string; description: string }[] = [
  {
    value: "all",
    label: "All products",
    description: "Every product sold in this tax region.",
  },
  {
    value: "specific",
    label: "Specific products",
    description:
      "Products with any of the types, categories or tags you choose.",
  },
];

export const TaxRuleDetailsSection = ({ compact }: SectionProps) => {
  const {
    register,
    formState: { errors },
  } = useFormContext<TaxRuleFormValues>();
  return (
    <FormSection title="">
      <div
        className={compact ? "flex flex-col gap-y-4" : "grid grid-cols-2 gap-4"}
      >
        <Field label="Name" htmlFor="name" error={errors.name?.message}>
          <Input
            id="name"
            placeholder="Beverage excise"
            {...register("name")}
          />
        </Field>
        <Field label="Code" htmlFor="code" error={errors.code?.message}>
          <Input id="code" placeholder="EXCISE-BEV" {...register("code")} />
        </Field>
      </div>
    </FormSection>
  );
};

export const TaxRuleMethodSection = () => {
  const { control, clearErrors } = useFormContext<TaxRuleFormValues>();
  return (
    <FormSection title="How is the tax calculated?">
      <Controller
        control={control}
        name="method"
        render={({ field }) => (
          <ChoiceCards
            aria-label="Method"
            value={field.value}
            onValueChange={(method) => {
              field.onChange(method);
              clearErrors();
            }}
            options={METHODS}
          />
        )}
      />
    </FormSection>
  );
};

type AmountRow = { id: string };

const grid = createDataGridHelper<AmountRow, TaxRuleFormValues>();

const numberColumn = ({
  id,
  header,
  field,
  min,
  placeholder,
}: {
  id: string;
  header: string;
  field: (index: number) => FieldPath<TaxRuleFormValues>;
  min: number;
  placeholder?: string;
}) =>
  grid.column({
    id,
    name: header,
    header,
    type: "number",
    disableHiding: true,
    size: 220,
    field: ({ row }) => field(row.index),
    cell: (context) => (
      <DataGrid.NumberCell
        context={context}
        min={min}
        placeholder={placeholder}
      />
    ),
  });

const SINGLE_ROW: AmountRow[] = [{ id: "amounts" }];

const amountColumns = (
  method: TaxRuleFormValues["method"],
  currency: string,
  unit: string,
) => {
  const money = currency ? ` (${currency.toUpperCase()})` : "";
  if (method === "percentage") {
    return [
      numberColumn({
        id: "rate",
        header: "Rate (%)",
        field: () => "rate",
        min: 0,
        placeholder: "5",
      }),
    ];
  }
  if (method === "volume") {
    return [
      numberColumn({
        id: "min_quantity",
        header: "From quantity",
        field: (index) => `volume_tiers.${index}.min_quantity`,
        min: 1,
      }),
      numberColumn({
        id: "tier_amount",
        header: `Tax per unit${money}`,
        field: (index) => `volume_tiers.${index}.amount`,
        min: 0,
      }),
    ];
  }
  const amount = numberColumn({
    id: "amount",
    header: `${method === "flat" ? "Amount per line" : method === "per_unit" ? "Amount per unit" : "Amount"}${money}`,
    field: () => "amount",
    min: 0,
    placeholder: "2.00",
  });
  if (method === "per_measure") {
    return [
      amount,
      numberColumn({
        id: "measure_quantity",
        header: `Per (${unit})`,
        field: () => "measure_quantity",
        min: 1,
        placeholder: "100",
      }),
    ];
  }
  return [amount];
};

// Only the chosen method's fields, entered in a grid; the step can't continue until they're valid.
export const TaxRuleAmountsSection = () => {
  const form = useFormContext<TaxRuleFormValues>();
  const {
    control,
    formState: { errors },
  } = form;
  const targets = useRuleTargets();
  const tiers = useFieldArray({ control, name: "volume_tiers" });
  const values = useWatch({ control }) as TaxRuleFormValues;
  const method = values.method;
  const unit =
    MEASURES.find((measure) => measure.value === values.measure)?.unit ?? "g";
  const columns = useMemo(
    () => amountColumns(method, values.currency_code, unit),
    [method, values.currency_code, unit],
  );
  const rows = method === "volume" ? tiers.fields : SINGLE_ROW;
  const example = describeExample(values);

  return (
    <>
      <FormSection
        title={
          method === "percentage"
            ? "Rate"
            : method === "volume"
              ? "Tiers"
              : "Amount"
        }
        description={
          method === "percentage"
            ? "Charged on the line's price before discounts."
            : method === "volume"
              ? "The highest tier a line reaches prices every unit on it."
              : method === "per_measure"
                ? "Variants without net content and lines in other currencies aren't taxed."
                : "Lines in other currencies aren't taxed."
        }
      >
        {method !== "percentage" && (
          <div className="grid grid-cols-2 gap-4">
            <Field
              label="Currency"
              htmlFor="currency_code"
              error={errors.currency_code?.message}
            >
              <Controller
                control={control}
                name="currency_code"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <Select.Trigger id="currency_code">
                      <Select.Value placeholder="Choose a currency" />
                    </Select.Trigger>
                    <Select.Content>
                      {targets.currencies.map((code) => (
                        <Select.Item key={code} value={code}>
                          {code.toUpperCase()}
                        </Select.Item>
                      ))}
                    </Select.Content>
                  </Select>
                )}
              />
              {targets.failed.currencies && (
                <Text size="small" className="text-ui-fg-error">
                  Couldn't load currencies.
                </Text>
              )}
            </Field>
            {method === "per_measure" && (
              <Field
                label="Charged on"
                htmlFor="measure"
                error={errors.measure?.message}
              >
                <Controller
                  control={control}
                  name="measure"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <Select.Trigger id="measure">
                        <Select.Value />
                      </Select.Trigger>
                      <Select.Content>
                        {MEASURES.map((measure) => (
                          <Select.Item
                            key={measure.value}
                            value={measure.value}
                          >
                            {measure.label}
                          </Select.Item>
                        ))}
                      </Select.Content>
                    </Select>
                  )}
                />
              </Field>
            )}
          </div>
        )}

        <div
          className="overflow-hidden rounded-lg border"
          style={{ height: 108 + rows.length * 40 }}
        >
          <DataGrid<AmountRow, TaxRuleFormValues>
            key={method}
            data={rows}
            columns={columns}
            state={form}
          />
        </div>

        {method === "volume" && (
          <div className="flex flex-col gap-y-2">
            {errors.volume_tiers?.message && (
              <Text size="small" className="text-ui-fg-error">
                {errors.volume_tiers.message}
              </Text>
            )}
            <div className="flex items-center gap-x-2">
              <Button
                type="button"
                size="small"
                variant="secondary"
                onClick={() => tiers.append({ min_quantity: "", amount: "" })}
              >
                Add tier
              </Button>
              <Button
                type="button"
                size="small"
                variant="transparent"
                disabled={tiers.fields.length === 1}
                onClick={() => tiers.remove(tiers.fields.length - 1)}
              >
                Remove last tier
              </Button>
            </div>
          </div>
        )}
      </FormSection>

      {example && (
        <Callout variant="example" title="Example">
          {example}
        </Callout>
      )}
    </>
  );
};

const toOptions = (options: TargetOption[]) =>
  options.map((option) => ({ value: option.id, label: option.label }));

export const TaxRuleProductsSection = () => {
  const {
    control,
    formState: { errors },
  } = useFormContext<TaxRuleFormValues>();
  const targets = useRuleTargets();
  const scope = useWatch({ control, name: "scope" });
  const method = useWatch({ control, name: "method" });
  const measure = useWatch({ control, name: "measure" });
  const perMeasure = method === "per_measure";
  const measured = useMeasuredProducts(
    measure,
    perMeasure && scope === "specific",
  );
  const measureLabel = measure === "volume" ? "net volume" : "net weight";
  const pickers = [
    ...(perMeasure
      ? [
          {
            name: "product_ids",
            label: `Products with a ${measureLabel}`,
            options: measured.data ?? [],
            failed: measured.isError,
          } as const,
        ]
      : []),
    {
      name: "product_type_ids",
      label: "Product types",
      options: targets.productTypes,
      failed: targets.failed.productTypes,
    },
    {
      name: "category_ids",
      label: "Categories",
      options: targets.categories,
      failed: targets.failed.categories,
    },
    {
      name: "tag_ids",
      label: "Tags",
      options: targets.tags,
      failed: targets.failed.tags,
    },
  ] as const;

  return (
    <>
      <FormSection
        title="Which products does it apply to?"
        description="Shipping is never taxed by rules."
      >
        <Controller
          control={control}
          name="scope"
          render={({ field }) => (
            <ChoiceCards
              aria-label="Products"
              value={field.value}
              onValueChange={field.onChange}
              options={SCOPES}
              error={errors.scope?.message}
            />
          )}
        />
        {scope === "specific" &&
          pickers.map((picker) => (
            <Field key={picker.name} label={picker.label} htmlFor={picker.name}>
              {picker.failed ? (
                <Text size="small" className="text-ui-fg-error">
                  Couldn't load these options.
                </Text>
              ) : (
                <Controller
                  control={control}
                  name={picker.name}
                  render={({ field }) => (
                    <Combobox
                      id={picker.name}
                      value={field.value}
                      onChange={(next) => field.onChange(next ?? [])}
                      options={toOptions(picker.options)}
                      displayMode="chips"
                      noResultsPlaceholder={
                        picker.options.length
                          ? undefined
                          : picker.name === "product_ids"
                            ? `No products with a ${measureLabel}`
                            : "No options"
                      }
                    />
                  )}
                />
              )}
            </Field>
          ))}
      </FormSection>
    </>
  );
};

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

// Reads the whole rule back in plain sentences before it's saved.
export const TaxRuleSummary = () => {
  const { control } = useFormContext<TaxRuleFormValues>();
  const values = useWatch({ control }) as TaxRuleFormValues;
  const targets = useRuleTargets();
  const perMeasure = values.method === "per_measure";
  const measured = useMeasuredProducts(
    values.measure,
    perMeasure && values.scope === "specific",
  );
  const amounts = formAmounts(values);
  const names = (ids: string[], options: TargetOption[]) =>
    ids.map((id) => options.find((option) => option.id === id)?.label ?? id);
  const matched = [
    ...(perMeasure ? names(values.product_ids, measured.data ?? []) : []),
    ...names(values.product_type_ids, targets.productTypes),
    ...names(values.category_ids, targets.categories),
    ...names(values.tag_ids, targets.tags),
  ];

  const items = [
    [values.name.trim(), values.code.trim() && `(${values.code.trim()})`]
      .filter(Boolean)
      .join(" "),
    amounts ? capitalize(describeTaxRule(amounts)) : "",
    values.scope === "all"
      ? "On every product"
      : matched.length
        ? `On products in ${matched.join(", ")}`
        : "",
    perMeasure ? `Only variants with a net ${values.measure}` : "",
    "Added on top of the tax region's rate",
  ].filter(Boolean);

  return <SummaryCard items={items} />;
};
