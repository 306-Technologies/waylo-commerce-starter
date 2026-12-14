import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261212064226 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "company_invite" drop constraint if exists "company_invite_token_hash_unique";`);
    this.addSql(`create table if not exists "company_invite" ("id" text not null, "company_id" text not null, "email" text not null, "role" text check ("role" in ('owner', 'admin', 'buyer', 'viewer')) not null, "token_hash" text not null, "expires_at" timestamptz not null, "accepted_at" timestamptz null, "revoked_at" timestamptz null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "company_invite_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_company_invite_deleted_at" ON "company_invite" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_company_invite_token_hash_unique" ON "company_invite" ("token_hash") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_company_invite_open_per_email" ON "company_invite" ("company_id", "email") WHERE accepted_at IS NULL AND revoked_at IS NULL AND deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "company_invite" cascade;`);
  }

}
