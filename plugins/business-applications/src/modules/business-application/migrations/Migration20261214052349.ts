import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261214052349 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "application_document" drop constraint if exists "application_document_application_id_requirement_code_side_unique";`);
    this.addSql(`create table if not exists "business_application" ("id" text not null, "customer_id" text not null, "auth_identity_id" text not null, "email" text not null, "status" text check ("status" in ('draft', 'submitted', 'approved', 'rejected')) not null default 'draft', "country_code" text not null, "province_code" text null, "fields" jsonb not null default '{}', "signer_name" text null, "signature_file_id" text null, "signed_at" timestamptz null, "signed_ip" text null, "submitted_at" timestamptz null, "reviewed_at" timestamptz null, "reviewed_by" text null, "rejection_reason" text null, "company_id" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "business_application_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_business_application_deleted_at" ON "business_application" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_business_application_customer_id" ON "business_application" ("customer_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_business_application_status" ON "business_application" ("status") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "application_document" ("id" text not null, "requirement_code" text not null, "requirement_name" text not null, "side" text check ("side" in ('front', 'back')) not null, "file_id" text not null, "file_name" text not null, "mime_type" text not null, "size" integer not null, "parsed_fields" jsonb null, "application_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "application_document_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_application_document_application_id" ON "application_document" ("application_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_application_document_deleted_at" ON "application_document" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_application_document_application_id_requirement_code_side_unique" ON "application_document" ("application_id", "requirement_code", "side") WHERE deleted_at IS NULL;`);

    this.addSql(`alter table if exists "application_document" add constraint "application_document_application_id_foreign" foreign key ("application_id") references "business_application" ("id") on update cascade on delete cascade;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "application_document" drop constraint if exists "application_document_application_id_foreign";`);

    this.addSql(`drop table if exists "business_application" cascade;`);

    this.addSql(`drop table if exists "application_document" cascade;`);
  }

}
