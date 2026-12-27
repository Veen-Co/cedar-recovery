import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_posts_resource_type" AS ENUM('none', 'external', 'document');
  CREATE TYPE "public"."enum__posts_v_version_resource_type" AS ENUM('none', 'external', 'document');
  ALTER TABLE "posts" ADD COLUMN "resource_type" "enum_posts_resource_type" DEFAULT 'none';
  ALTER TABLE "posts" ADD COLUMN "resource_url" varchar;
  ALTER TABLE "posts" ADD COLUMN "resource_document_id" integer;
  ALTER TABLE "_posts_v" ADD COLUMN "version_resource_type" "enum__posts_v_version_resource_type" DEFAULT 'none';
  ALTER TABLE "_posts_v" ADD COLUMN "version_resource_url" varchar;
  ALTER TABLE "_posts_v" ADD COLUMN "version_resource_document_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "resource_button_document" varchar DEFAULT 'Open PDF';
  ALTER TABLE "site_settings" ADD COLUMN "resource_button_external" varchar DEFAULT 'Open resource';
  ALTER TABLE "posts" ADD CONSTRAINT "posts_resource_document_id_documents_id_fk" FOREIGN KEY ("resource_document_id") REFERENCES "public"."documents"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_resource_document_id_documents_id_fk" FOREIGN KEY ("version_resource_document_id") REFERENCES "public"."documents"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "posts_resource_resource_document_idx" ON "posts" USING btree ("resource_document_id");
  CREATE INDEX "_posts_v_version_resource_version_resource_document_idx" ON "_posts_v" USING btree ("version_resource_document_id");
  -- Hand-added: carry each post's external link over as an external
  -- resource before the old columns go. Its label is dropped: the button text
  -- now comes from Site Settings.
  UPDATE "posts" SET "resource_type" = 'external', "resource_url" = "external_link_url"
    WHERE "external_link_url" IS NOT NULL AND "external_link_url" <> '';
  UPDATE "_posts_v" SET "version_resource_type" = 'external', "version_resource_url" = "version_external_link_url"
    WHERE "version_external_link_url" IS NOT NULL AND "version_external_link_url" <> '';
  ALTER TABLE "posts" DROP COLUMN "external_link_url";
  ALTER TABLE "posts" DROP COLUMN "external_link_label";
  ALTER TABLE "_posts_v" DROP COLUMN "version_external_link_url";
  ALTER TABLE "_posts_v" DROP COLUMN "version_external_link_label";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "posts" DROP CONSTRAINT "posts_resource_document_id_documents_id_fk";
  
  ALTER TABLE "_posts_v" DROP CONSTRAINT "_posts_v_version_resource_document_id_documents_id_fk";
  
  DROP INDEX "posts_resource_resource_document_idx";
  DROP INDEX "_posts_v_version_resource_version_resource_document_idx";
  ALTER TABLE "posts" ADD COLUMN "external_link_url" varchar;
  ALTER TABLE "posts" ADD COLUMN "external_link_label" varchar;
  ALTER TABLE "_posts_v" ADD COLUMN "version_external_link_url" varchar;
  ALTER TABLE "_posts_v" ADD COLUMN "version_external_link_label" varchar;
  -- Hand-added: external resources go back to the external link. Documents
  -- have nowhere to go and are dropped.
  UPDATE "posts" SET "external_link_url" = "resource_url" WHERE "resource_type" = 'external';
  UPDATE "_posts_v" SET "version_external_link_url" = "version_resource_url"
    WHERE "version_resource_type" = 'external';
  ALTER TABLE "posts" DROP COLUMN "resource_type";
  ALTER TABLE "posts" DROP COLUMN "resource_url";
  ALTER TABLE "posts" DROP COLUMN "resource_document_id";
  ALTER TABLE "_posts_v" DROP COLUMN "version_resource_type";
  ALTER TABLE "_posts_v" DROP COLUMN "version_resource_url";
  ALTER TABLE "_posts_v" DROP COLUMN "version_resource_document_id";
  ALTER TABLE "site_settings" DROP COLUMN "resource_button_document";
  ALTER TABLE "site_settings" DROP COLUMN "resource_button_external";
  DROP TYPE "public"."enum_posts_resource_type";
  DROP TYPE "public"."enum__posts_v_version_resource_type";`)
}
