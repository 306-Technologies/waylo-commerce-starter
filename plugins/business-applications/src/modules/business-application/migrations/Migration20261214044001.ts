import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261214044001 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "document_requirement" drop constraint if exists "document_requirement_document_region_id_code_unique";`);
    this.addSql(`alter table if exists "document_region" drop constraint if exists "document_region_country_code_province_code_unique";`);
    this.addSql(`create table if not exists "document_region" ("id" text not null, "country_code" text not null, "province_code" text null, "parent_id" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "document_region_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_document_region_deleted_at" ON "document_region" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_document_region_country_code_province_code_unique" ON "document_region" ("country_code", "province_code") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_document_region_parent_id" ON "document_region" ("parent_id") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "document_requirement" ("id" text not null, "code" text not null, "name" text not null, "needs_back" boolean not null default false, "is_required" boolean not null default true, "document_region_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "document_requirement_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_document_requirement_document_region_id" ON "document_requirement" ("document_region_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_document_requirement_deleted_at" ON "document_requirement" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_document_requirement_document_region_id_code_unique" ON "document_requirement" ("document_region_id", "code") WHERE deleted_at IS NULL;`);

    this.addSql(`alter table if exists "document_requirement" add constraint "document_requirement_document_region_id_foreign" foreign key ("document_region_id") references "document_region" ("id") on update cascade on delete cascade;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "document_requirement" drop constraint if exists "document_requirement_document_region_id_foreign";`);

    this.addSql(`drop table if exists "document_region" cascade;`);

    this.addSql(`drop table if exists "document_requirement" cascade;`);
  }

}
