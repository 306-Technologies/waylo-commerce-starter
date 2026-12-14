# plugins/business-applications: business account applications

Owns the `businessApplication` module: `document_region` (`country_code`, `province_code` nullable, `parent_id` nullable), `document_requirement` (`document_region_id`, `code`, `name`, `needs_back`, `is_required`), `business_application` (one applicant's draft, then submission) and `application_document` (one uploaded side of a document). Contract: the `Document Requirements` tag in `docs/specs/openapi/admin.yaml` and `Business Applications` in `store.yaml`.

## Rules
- Regions copy Medusa's tax regions: a country region (`province_code` and `parent_id` null), and state or province regions pointing at it through `parent_id`. A state can only be added once its country has a region. One region per country or state.
- Codes are stored lower case: `country_code` is ISO 3166-1 alpha-2 (`us`), `province_code` ISO 3166-2 (`us-in`), as Medusa stores them on tax regions and addresses.
- What an applicant uploads is one pure function, `mergeRequirements` (`business-applications/requirements.ts`): the country's requirements, then the state's; a state requirement with the same `code` replaces the country's there, any other code is added. A state without its own requirements gets the country's. Required first, then by name.
- `code` is unique within a region (workflow check plus a unique index), not across regions: reusing a country's code in a state is how a state overrides it.
- Deleting a country deletes its states too; requirements go with their region through the model cascade. Both are soft deletes.
- `GET /store/document-requirements` is public (publishable key only): applicants aren't signed in to a company yet.

## Applications
- An applicant is a signed-in customer with no company. One open (`draft` or `submitted`) application per customer; a rejected applicant can start again. Only a draft can be changed.
- Documents and signatures go to the file module as `private` and are only served by routes that check who is asking. A replaced or removed upload's file is deleted in the workflow's last step, after everything that can fail.
- `createDocumentParser` (`business-applications/document-parser.ts`) reads a document's fields. `BUSINESS_APPLICATIONS_DOCUMENT_PARSER=mock` turns on a stand-in with sample details; unset reads nothing, so invented details never reach a real application. Waylo AI's client replaces the mock there *(verify its contract when it exists)*.
- Read fields only fill empty ones (`fillEmptyFields`); what the applicant typed always wins. They're saved on the application, and what each document said is kept on it as `parsed_fields`.
- Submitting checks the current requirements for the application's country and state (`missingForSubmission`): each side of every required document, the required fields, and a signature.
- Review is admin-only (`business_applications` area). Approving runs the company plugin's own workflows as steps: an `active` company (`metadata.business_application_id`), the applicant as `owner`, their address as the default billing address. It's refused if the applicant joined a company meanwhile, and any failure rolls all of it back. Rejecting needs a reason the applicant sees; they can then start again.
