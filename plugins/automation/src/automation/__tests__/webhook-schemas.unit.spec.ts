import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import Ajv2020 from "ajv/dist/2020"
import addFormats from "ajv-formats"
import type { AnySchemaObject, ValidateFunction } from "ajv/dist/2020"
import { AUTOMATION_EVENTS, findAutomationEvent, sampleData, snapshotFields } from "../events"
import { buildPayload, toPlainData } from "../payload"

const WEBHOOKS_DIR = join(__dirname, "../../../../../docs/specs/webhooks")

const isObject = (value: unknown): value is AnySchemaObject =>
  typeof value === "object" && value !== null && !Array.isArray(value)

const loadSchema = (event: string): AnySchemaObject => {
  const schema: unknown = JSON.parse(readFileSync(join(WEBHOOKS_DIR, `${event}.v1.json`), "utf8"))
  if (!isObject(schema)) {
    throw new Error(`${event}.v1.json isn't a JSON Schema object`)
  }
  return schema
}

const validatorFor = (schema: AnySchemaObject): ValidateFunction => {
  const ajv = new Ajv2020({ strict: true, allowUnionTypes: true, allErrors: true })
  addFormats(ajv)
  return ajv.compile(schema)
}

const dataSchema = (schema: AnySchemaObject): unknown =>
  isObject(schema.properties) ? schema.properties.data : undefined

const fieldKeys = (schema: unknown, prefix = ""): string[] => {
  if (!isObject(schema)) {
    return []
  }
  const record = isObject(schema.items) ? schema.items : schema
  if (!isObject(record.properties)) {
    return prefix ? [prefix] : []
  }
  return Object.entries(record.properties).flatMap(([key, child]) =>
    fieldKeys(child, prefix ? `${prefix}.${key}` : key)
  )
}

const emitted = (name: string): Record<string, unknown> =>
  buildPayload({
    eventId: "evt_01jb2x7qb3contract000000",
    type: name,
    data: toPlainData(sampleData(findAutomationEvent(name))),
    now: new Date("2026-11-12T09:00:01.000Z"),
  })

describe("webhook schemas", () => {
  it("has exactly one v1 schema per catalog event", () => {
    const files = readdirSync(WEBHOOKS_DIR).filter((file) => file.endsWith(".json"))
    const expected = AUTOMATION_EVENTS.map((event) => `${event.name}.v1.json`)
    expect([...files].sort()).toEqual([...expected].sort())
  })

  it.each(AUTOMATION_EVENTS.map((event) => [event.name, event] as const))(
    "%s: the emitted payload matches its schema and the schema covers the catalog fields",
    (name, event) => {
      const schema = loadSchema(name)
      expect(schema.$id).toBe(`urn:waylo-commerce:webhook:${name}:v1`)

      const validate = validatorFor(schema)
      validate(emitted(name))
      expect(validate.errors ?? []).toEqual([])

      expect(fieldKeys(dataSchema(schema)).sort()).toEqual(snapshotFields(event).sort())
    }
  )

  it("rejects a payload that doesn't match its schema", () => {
    const validate = validatorFor(loadSchema("order.placed"))
    const payload = emitted("order.placed")
    const data = isObject(payload.data) ? payload.data : {}

    expect(validate({ ...payload, data: { ...data, total: "100" } })).toBe(false)
    expect(validate({ ...payload, type: "order.updated" })).toBe(false)
    const withoutId = Object.fromEntries(Object.entries(data).filter(([key]) => key !== "id"))
    expect(validate({ ...payload, data: withoutId })).toBe(false)
  })
})
