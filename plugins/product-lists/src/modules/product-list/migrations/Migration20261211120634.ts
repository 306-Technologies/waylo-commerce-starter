import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261211120634 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "product_list_item" drop constraint if exists "product_list_item_list_id_variant_id_unique";`);
    this.addSql(`create table if not exists "product_list" ("id" text not null, "customer_id" text not null, "company_id" text null, "name" text not null, "shared" boolean not null default false, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "product_list_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_product_list_deleted_at" ON "product_list" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_product_list_customer_id" ON "product_list" ("customer_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_product_list_company_id_shared" ON "product_list" ("company_id", "shared") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "product_list_item" ("id" text not null, "list_id" text not null, "variant_id" text not null, "product_id" text not null, "quantity" integer not null default 1, "note" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "product_list_item_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_product_list_item_list_id" ON "product_list_item" ("list_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_product_list_item_deleted_at" ON "product_list_item" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_product_list_item_list_id_variant_id_unique" ON "product_list_item" ("list_id", "variant_id") WHERE deleted_at IS NULL;`);

    this.addSql(`alter table if exists "product_list_item" add constraint "product_list_item_list_id_foreign" foreign key ("list_id") references "product_list" ("id") on update cascade on delete cascade;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "product_list_item" drop constraint if exists "product_list_item_list_id_foreign";`);

    this.addSql(`drop table if exists "product_list" cascade;`);

    this.addSql(`drop table if exists "product_list_item" cascade;`);
  }

}
