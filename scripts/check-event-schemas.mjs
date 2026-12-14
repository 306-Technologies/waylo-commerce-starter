// Checks every event schema in docs/specs/events and webhook schema in
// docs/specs/webhooks against docs/conventions/events.md: file name
// <entity>.<action>.v<N>.json, matching $id and title, a description, a valid
// JSON Schema 2020-12 document, and examples that pass the schema.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const SCHEMA_SETS = [
  {
    label: "Event",
    dir: "docs/specs/events",
    urn: "event",
    fileName: /^([a-z0-9-]+)\.([a-z0-9-]+)\.v([1-9][0-9]*)\.json$/,
  },
  {
    label: "Webhook",
    dir: "docs/specs/webhooks",
    urn: "webhook",
    fileName: /^([a-z0-9-]+)\.([a-z0-9_-]+)\.v([1-9][0-9]*)\.json$/,
  },
];
const DIALECT = "https://json-schema.org/draft/2020-12/schema";

const ajv = new Ajv2020({ strict: true, allowUnionTypes: true, allErrors: true });
addFormats(ajv);

const problems = [];
const counts = [];

for (const { label, dir, urn, fileName } of SCHEMA_SETS) {
  const files = readdirSync(dir).filter((file) => file.endsWith(".json"));
  counts.push(`${label} schemas OK (${files.length})`);

  for (const file of files) {
    const report = (message) => problems.push(`${dir}/${file}: ${message}`);
    const match = fileName.exec(file);

    if (!match) {
      report("name must be <entity>.<action>.v<N>.json");
      continue;
    }

    const [, entity, action, version] = match;
    const eventName = `${entity}.${action}`;
    const schema = JSON.parse(readFileSync(path.join(dir, file), "utf8"));
    const id = `urn:waylo-commerce:${urn}:${eventName}:v${version}`;

    if (schema.$schema !== DIALECT) report(`$schema must be ${DIALECT}`);
    if (schema.$id !== id) report(`$id must be ${id}`);
    if (schema.title !== eventName) report(`title must be ${eventName}`);
    if (!schema.description) report("description is required");
    if (!Array.isArray(schema.examples) || schema.examples.length === 0) {
      report("at least one example is required");
    }

    let validate;
    try {
      validate = ajv.compile(schema);
    } catch (error) {
      report(`invalid schema: ${error.message}`);
      continue;
    }

    for (const [index, example] of (schema.examples ?? []).entries()) {
      if (!validate(example)) {
        report(
          `example ${index} fails the schema: ${ajv.errorsText(validate.errors)}`,
        );
      }
    }
  }
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}

console.log(counts.join("\n"));
