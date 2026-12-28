import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "pages_blocks_card" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_card" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_blocks_card" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_card" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_card" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_card" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "posts_page_blocks_card" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_posts_page_v_blocks_card" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_page_blocks_card" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_page_v_blocks_card" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "pages_blocks_card" ADD CONSTRAINT "pages_blocks_card_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_card" ADD CONSTRAINT "pages_blocks_card_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_card" ADD CONSTRAINT "_pages_v_blocks_card_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_card" ADD CONSTRAINT "_pages_v_blocks_card_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_card" ADD CONSTRAINT "projects_blocks_card_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_blocks_card" ADD CONSTRAINT "projects_blocks_card_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_card" ADD CONSTRAINT "_projects_v_blocks_card_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_card" ADD CONSTRAINT "_projects_v_blocks_card_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_card" ADD CONSTRAINT "home_blocks_card_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_card" ADD CONSTRAINT "home_blocks_card_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_card" ADD CONSTRAINT "_home_v_blocks_card_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_card" ADD CONSTRAINT "_home_v_blocks_card_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page_blocks_card" ADD CONSTRAINT "posts_page_blocks_card_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts_page_blocks_card" ADD CONSTRAINT "posts_page_blocks_card_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v_blocks_card" ADD CONSTRAINT "_posts_page_v_blocks_card_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_page_v_blocks_card" ADD CONSTRAINT "_posts_page_v_blocks_card_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page_blocks_card" ADD CONSTRAINT "projects_page_blocks_card_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_page_blocks_card" ADD CONSTRAINT "projects_page_blocks_card_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v_blocks_card" ADD CONSTRAINT "_projects_page_v_blocks_card_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_page_v_blocks_card" ADD CONSTRAINT "_projects_page_v_blocks_card_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_page_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_card_order_idx" ON "pages_blocks_card" USING btree ("_order");
  CREATE INDEX "pages_blocks_card_parent_id_idx" ON "pages_blocks_card" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_card_path_idx" ON "pages_blocks_card" USING btree ("_path");
  CREATE INDEX "pages_blocks_card_image_idx" ON "pages_blocks_card" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_card_order_idx" ON "_pages_v_blocks_card" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_card_parent_id_idx" ON "_pages_v_blocks_card" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_card_path_idx" ON "_pages_v_blocks_card" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_card_image_idx" ON "_pages_v_blocks_card" USING btree ("image_id");
  CREATE INDEX "projects_blocks_card_order_idx" ON "projects_blocks_card" USING btree ("_order");
  CREATE INDEX "projects_blocks_card_parent_id_idx" ON "projects_blocks_card" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_card_path_idx" ON "projects_blocks_card" USING btree ("_path");
  CREATE INDEX "projects_blocks_card_image_idx" ON "projects_blocks_card" USING btree ("image_id");
  CREATE INDEX "_projects_v_blocks_card_order_idx" ON "_projects_v_blocks_card" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_card_parent_id_idx" ON "_projects_v_blocks_card" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_card_path_idx" ON "_projects_v_blocks_card" USING btree ("_path");
  CREATE INDEX "_projects_v_blocks_card_image_idx" ON "_projects_v_blocks_card" USING btree ("image_id");
  CREATE INDEX "home_blocks_card_order_idx" ON "home_blocks_card" USING btree ("_order");
  CREATE INDEX "home_blocks_card_parent_id_idx" ON "home_blocks_card" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_card_path_idx" ON "home_blocks_card" USING btree ("_path");
  CREATE INDEX "home_blocks_card_image_idx" ON "home_blocks_card" USING btree ("image_id");
  CREATE INDEX "_home_v_blocks_card_order_idx" ON "_home_v_blocks_card" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_card_parent_id_idx" ON "_home_v_blocks_card" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_card_path_idx" ON "_home_v_blocks_card" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_card_image_idx" ON "_home_v_blocks_card" USING btree ("image_id");
  CREATE INDEX "posts_page_blocks_card_order_idx" ON "posts_page_blocks_card" USING btree ("_order");
  CREATE INDEX "posts_page_blocks_card_parent_id_idx" ON "posts_page_blocks_card" USING btree ("_parent_id");
  CREATE INDEX "posts_page_blocks_card_path_idx" ON "posts_page_blocks_card" USING btree ("_path");
  CREATE INDEX "posts_page_blocks_card_image_idx" ON "posts_page_blocks_card" USING btree ("image_id");
  CREATE INDEX "_posts_page_v_blocks_card_order_idx" ON "_posts_page_v_blocks_card" USING btree ("_order");
  CREATE INDEX "_posts_page_v_blocks_card_parent_id_idx" ON "_posts_page_v_blocks_card" USING btree ("_parent_id");
  CREATE INDEX "_posts_page_v_blocks_card_path_idx" ON "_posts_page_v_blocks_card" USING btree ("_path");
  CREATE INDEX "_posts_page_v_blocks_card_image_idx" ON "_posts_page_v_blocks_card" USING btree ("image_id");
  CREATE INDEX "projects_page_blocks_card_order_idx" ON "projects_page_blocks_card" USING btree ("_order");
  CREATE INDEX "projects_page_blocks_card_parent_id_idx" ON "projects_page_blocks_card" USING btree ("_parent_id");
  CREATE INDEX "projects_page_blocks_card_path_idx" ON "projects_page_blocks_card" USING btree ("_path");
  CREATE INDEX "projects_page_blocks_card_image_idx" ON "projects_page_blocks_card" USING btree ("image_id");
  CREATE INDEX "_projects_page_v_blocks_card_order_idx" ON "_projects_page_v_blocks_card" USING btree ("_order");
  CREATE INDEX "_projects_page_v_blocks_card_parent_id_idx" ON "_projects_page_v_blocks_card" USING btree ("_parent_id");
  CREATE INDEX "_projects_page_v_blocks_card_path_idx" ON "_projects_page_v_blocks_card" USING btree ("_path");
  CREATE INDEX "_projects_page_v_blocks_card_image_idx" ON "_projects_page_v_blocks_card" USING btree ("image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_blocks_card" CASCADE;
  DROP TABLE "_pages_v_blocks_card" CASCADE;
  DROP TABLE "projects_blocks_card" CASCADE;
  DROP TABLE "_projects_v_blocks_card" CASCADE;
  DROP TABLE "home_blocks_card" CASCADE;
  DROP TABLE "_home_v_blocks_card" CASCADE;
  DROP TABLE "posts_page_blocks_card" CASCADE;
  DROP TABLE "_posts_page_v_blocks_card" CASCADE;
  DROP TABLE "projects_page_blocks_card" CASCADE;
  DROP TABLE "_projects_page_v_blocks_card" CASCADE;`)
}
