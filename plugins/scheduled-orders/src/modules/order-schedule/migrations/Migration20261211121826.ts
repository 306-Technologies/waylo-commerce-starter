import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261211121826 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table if not exists "order_schedule" ("id" text not null, "customer_id" text not null, "company_id" text null, "name" text not null, "region_id" text not null, "sales_channel_id" text not null, "currency_code" text not null, "items" jsonb not null, "shipping_address" jsonb null, "billing_address" jsonb null, "shipping_option_id" text null, "frequency" text check ("frequency" in ('once', 'weekly', 'every_2_weeks', 'monthly', 'quarterly')) not null, "starts_at" timestamptz not null, "next_run_at" timestamptz null, "ends_at" timestamptz null, "status" text check ("status" in ('active', 'paused', 'canceled', 'completed')) not null default 'active', "last_run_at" timestamptz null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "order_schedule_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_order_schedule_deleted_at" ON "order_schedule" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_order_schedule_status_next_run_at" ON "order_schedule" ("status", "next_run_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_order_schedule_customer_id" ON "order_schedule" ("customer_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_order_schedule_company_id" ON "order_schedule" ("company_id") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "order_schedule_run" ("id" text not null, "scheduled_for" timestamptz not null, "status" text check ("status" in ('processing', 'placed', 'needs_checkout', 'failed')) not null default 'processing', "cart_id" text null, "order_id" text null, "reason_code" text null, "schedule_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "order_schedule_run_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_order_schedule_run_schedule_id" ON "order_schedule_run" ("schedule_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_order_schedule_run_deleted_at" ON "order_schedule_run" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_order_schedule_run_one_per_date" ON "order_schedule_run" ("schedule_id", "scheduled_for") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_order_schedule_run_status" ON "order_schedule_run" ("status") WHERE deleted_at IS NULL;`);

    this.addSql(`alter table if exists "order_schedule_run" add constraint "order_schedule_run_schedule_id_foreign" foreign key ("schedule_id") references "order_schedule" ("id") on update cascade;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "order_schedule_run" drop constraint if exists "order_schedule_run_schedule_id_foreign";`);

    this.addSql(`drop table if exists "order_schedule" cascade;`);

    this.addSql(`drop table if exists "order_schedule_run" cascade;`);
  }

}
