import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Where every new site's database starts: the schema on 18 December 2026, as
// one migration. Sites made before that keep the older ones instead (SETUP.md,
// "Schema changes & migrations").
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_users_role" AS ENUM('admin', 'editor', 'contributor');
  CREATE TYPE "public"."enum_hero_layout" AS ENUM('textOnly', 'split', 'photo', 'none');
  CREATE TYPE "public"."enum_section_surface" AS ENUM('default', 'muted', 'dark', 'tint');
  CREATE TYPE "public"."enum_link_type" AS ENUM('reference', 'fixed', 'custom');
  CREATE TYPE "public"."enum_link_fixed_page" AS ENUM('home', 'posts', 'projects');
  CREATE TYPE "public"."enum_link_appearance" AS ENUM('primary', 'secondary');
  CREATE TYPE "public"."enum_posts_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__posts_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_cell_width" AS ENUM('equal', '1/4', '1/3', '5/12', '1/2', '2/3', '3/4');
  CREATE TYPE "public"."enum_section_header_layout" AS ENUM('left', 'center', 'right', 'split');
  CREATE TYPE "public"."enum_pages_blocks_collection_list_source" AS ENUM('posts', 'projects');
  CREATE TYPE "public"."enum_pages_blocks_testimonials_layout" AS ENUM('grid', 'carousel');
  CREATE TYPE "public"."enum_pages_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__pages_v_blocks_collection_list_source" AS ENUM('posts', 'projects');
  CREATE TYPE "public"."enum__pages_v_blocks_testimonials_layout" AS ENUM('grid', 'carousel');
  CREATE TYPE "public"."enum__pages_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_utility_pages_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__utility_pages_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_projects_blocks_collection_list_source" AS ENUM('posts', 'projects');
  CREATE TYPE "public"."enum_projects_blocks_testimonials_layout" AS ENUM('grid', 'carousel');
  CREATE TYPE "public"."enum_projects_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__projects_v_blocks_collection_list_source" AS ENUM('posts', 'projects');
  CREATE TYPE "public"."enum__projects_v_blocks_testimonials_layout" AS ENUM('grid', 'carousel');
  CREATE TYPE "public"."enum__projects_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_authors_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__authors_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_faqs_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__faqs_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_testimonials_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__testimonials_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_forms_fields_type" AS ENUM('text', 'email', 'phone', 'textarea', 'select', 'checkbox');
  CREATE TYPE "public"."enum_forms_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__forms_v_version_fields_type" AS ENUM('text', 'email', 'phone', 'textarea', 'select', 'checkbox');
  CREATE TYPE "public"."enum__forms_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_form_submissions_email_status" AS ENUM('pending', 'sent', 'failed', 'paused', 'noRecipients', 'notSetUp');
  CREATE TYPE "public"."enum_home_blocks_collection_list_source" AS ENUM('posts', 'projects');
  CREATE TYPE "public"."enum_home_blocks_testimonials_layout" AS ENUM('grid', 'carousel');
  CREATE TYPE "public"."enum_home_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__home_v_blocks_collection_list_source" AS ENUM('posts', 'projects');
  CREATE TYPE "public"."enum__home_v_blocks_testimonials_layout" AS ENUM('grid', 'carousel');
  CREATE TYPE "public"."enum__home_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_posts_page_blocks_collection_list_source" AS ENUM('posts', 'projects');
  CREATE TYPE "public"."enum_posts_page_blocks_testimonials_layout" AS ENUM('grid', 'carousel');
  CREATE TYPE "public"."enum_posts_page_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__posts_page_v_blocks_collection_list_source" AS ENUM('posts', 'projects');
  CREATE TYPE "public"."enum__posts_page_v_blocks_testimonials_layout" AS ENUM('grid', 'carousel');
  CREATE TYPE "public"."enum__posts_page_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_projects_page_blocks_collection_list_source" AS ENUM('posts', 'projects');
  CREATE TYPE "public"."enum_projects_page_blocks_testimonials_layout" AS ENUM('grid', 'carousel');
  CREATE TYPE "public"."enum_projects_page_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__projects_page_v_blocks_collection_list_source" AS ENUM('posts', 'projects');
  CREATE TYPE "public"."enum__projects_page_v_blocks_testimonials_layout" AS ENUM('grid', 'carousel');
  CREATE TYPE "public"."enum__projects_page_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"role" "enum_users_role" DEFAULT 'contributor',
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"prefix" varchar DEFAULT '',
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_small_url" varchar,
  	"sizes_small_width" numeric,
  	"sizes_small_height" numeric,
  	"sizes_small_mime_type" varchar,
  	"sizes_small_filesize" numeric,
  	"sizes_small_filename" varchar,
  	"sizes_medium_url" varchar,
  	"sizes_medium_width" numeric,
  	"sizes_medium_height" numeric,
  	"sizes_medium_mime_type" varchar,
  	"sizes_medium_filesize" numeric,
  	"sizes_medium_filename" varchar,
  	"sizes_large_url" varchar,
  	"sizes_large_width" numeric,
  	"sizes_large_height" numeric,
  	"sizes_large_mime_type" varchar,
  	"sizes_large_filesize" numeric,
  	"sizes_large_filename" varchar,
  	"sizes_xlarge_url" varchar,
  	"sizes_xlarge_width" numeric,
  	"sizes_xlarge_height" numeric,
  	"sizes_xlarge_mime_type" varchar,
  	"sizes_xlarge_filesize" numeric,
  	"sizes_xlarge_filename" varchar,
  	"sizes_og_url" varchar,
  	"sizes_og_width" numeric,
  	"sizes_og_height" numeric,
  	"sizes_og_mime_type" varchar,
  	"sizes_og_filesize" numeric,
  	"sizes_og_filename" varchar
  );
  
  CREATE TABLE "documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"prefix" varchar DEFAULT 'documents',
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "categories" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar NOT NULL,
  	"description" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "posts_blocks_callout" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"text" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "posts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar,
  	"hero_variant" "enum_hero_layout" DEFAULT 'textOnly',
  	"hero_surface" "enum_section_surface" DEFAULT 'default',
  	"hero_eyebrow" varchar,
  	"hero_heading" jsonb,
  	"hero_subheading" varchar,
  	"hero_image_id" integer,
  	"hero_cta_type" "enum_link_type" DEFAULT 'reference',
  	"hero_cta_new_tab" boolean,
  	"hero_cta_fixed_page" "enum_link_fixed_page",
  	"hero_cta_url" varchar,
  	"hero_cta_label" varchar,
  	"hero_cta_hash" varchar,
  	"hero_cta_query" varchar,
  	"hero_cta_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"summary" varchar,
  	"body" jsonb,
  	"external_link_url" varchar,
  	"external_link_label" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"meta_no_index" boolean DEFAULT false,
  	"meta_canonical" varchar,
  	"published_date" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_posts_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "posts_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"utility_pages_id" integer,
  	"posts_id" integer,
  	"projects_id" integer,
  	"documents_id" integer,
  	"authors_id" integer,
  	"categories_id" integer
  );
  
  CREATE TABLE "_posts_v_blocks_callout" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"text" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_posts_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_generate_slug" boolean DEFAULT true,
  	"version_slug" varchar,
  	"version_hero_variant" "enum_hero_layout" DEFAULT 'textOnly',
  	"version_hero_surface" "enum_section_surface" DEFAULT 'default',
  	"version_hero_eyebrow" varchar,
  	"version_hero_heading" jsonb,
  	"version_hero_subheading" varchar,
  	"version_hero_image_id" integer,
  	"version_hero_cta_type" "enum_link_type" DEFAULT 'reference',
  	"version_hero_cta_new_tab" boolean,
  	"version_hero_cta_fixed_page" "enum_link_fixed_page",
  	"version_hero_cta_url" varchar,
  	"version_hero_cta_label" varchar,
  	"version_hero_cta_hash" varchar,
  	"version_hero_cta_query" varchar,
  	"version_hero_cta_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"version_summary" varchar,
  	"version_body" jsonb,
  	"version_external_link_url" varchar,
  	"version_external_link_label" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"version_meta_no_index" boolean DEFAULT false,
  	"version_meta_canonical" varchar,
  	"version_published_date" timestamp(3) with time zone,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__posts_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_posts_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"utility_pages_id" integer,
  	"posts_id" integer,
  	"projects_id" integer,
  	"documents_id" integer,
  	"authors_id" integer,
  	"categories_id" integer
  );
  
  CREATE TABLE "pages_blocks_content_layout_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "pages_blocks_rich_text_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "pages_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"content" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_image" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"image_id" integer,
  	"caption" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_content_layout" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_card_grid_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "pages_blocks_card_grid_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_hash" varchar,
  	"link_query" varchar
  );
  
  CREATE TABLE "pages_blocks_card_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_collection_list_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "pages_blocks_collection_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"source" "enum_pages_blocks_collection_list_source" DEFAULT 'posts',
  	"limit" numeric DEFAULT 3,
  	"category_id" integer,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_steps_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "pages_blocks_steps_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "pages_blocks_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_testimonials_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "pages_blocks_testimonials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"layout" "enum_pages_blocks_testimonials_layout" DEFAULT 'grid',
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_faq_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "pages_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_call_to_action_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "pages_blocks_call_to_action" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'center',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_form_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "pages_blocks_form" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"form_id" integer,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar,
  	"hero_variant" "enum_hero_layout" DEFAULT 'textOnly',
  	"hero_surface" "enum_section_surface" DEFAULT 'default',
  	"hero_eyebrow" varchar,
  	"hero_heading" jsonb,
  	"hero_subheading" varchar,
  	"hero_image_id" integer,
  	"hero_cta_type" "enum_link_type" DEFAULT 'reference',
  	"hero_cta_new_tab" boolean,
  	"hero_cta_fixed_page" "enum_link_fixed_page",
  	"hero_cta_url" varchar,
  	"hero_cta_label" varchar,
  	"hero_cta_hash" varchar,
  	"hero_cta_query" varchar,
  	"hero_cta_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"meta_no_index" boolean DEFAULT false,
  	"meta_canonical" varchar,
  	"parent_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_pages_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "pages_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"utility_pages_id" integer,
  	"posts_id" integer,
  	"projects_id" integer,
  	"documents_id" integer,
  	"testimonials_id" integer,
  	"faqs_id" integer
  );
  
  CREATE TABLE "_pages_v_blocks_content_layout_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_rich_text_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"content" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_image" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"image_id" integer,
  	"caption" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_content_layout" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_card_grid_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_card_grid_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_card_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_collection_list_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_collection_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"source" "enum__pages_v_blocks_collection_list_source" DEFAULT 'posts',
  	"limit" numeric DEFAULT 3,
  	"category_id" integer,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_steps_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_steps_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_testimonials_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_testimonials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"layout" "enum__pages_v_blocks_testimonials_layout" DEFAULT 'grid',
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_faq_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_call_to_action_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_call_to_action" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'center',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_form_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_form" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"form_id" integer,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_generate_slug" boolean DEFAULT true,
  	"version_slug" varchar,
  	"version_hero_variant" "enum_hero_layout" DEFAULT 'textOnly',
  	"version_hero_surface" "enum_section_surface" DEFAULT 'default',
  	"version_hero_eyebrow" varchar,
  	"version_hero_heading" jsonb,
  	"version_hero_subheading" varchar,
  	"version_hero_image_id" integer,
  	"version_hero_cta_type" "enum_link_type" DEFAULT 'reference',
  	"version_hero_cta_new_tab" boolean,
  	"version_hero_cta_fixed_page" "enum_link_fixed_page",
  	"version_hero_cta_url" varchar,
  	"version_hero_cta_label" varchar,
  	"version_hero_cta_hash" varchar,
  	"version_hero_cta_query" varchar,
  	"version_hero_cta_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"version_meta_no_index" boolean DEFAULT false,
  	"version_meta_canonical" varchar,
  	"version_parent_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__pages_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_pages_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"utility_pages_id" integer,
  	"posts_id" integer,
  	"projects_id" integer,
  	"documents_id" integer,
  	"testimonials_id" integer,
  	"faqs_id" integer
  );
  
  CREATE TABLE "utility_pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar,
  	"last_updated" timestamp(3) with time zone,
  	"body" jsonb,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"meta_no_index" boolean DEFAULT false,
  	"meta_canonical" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_utility_pages_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_utility_pages_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_generate_slug" boolean DEFAULT true,
  	"version_slug" varchar,
  	"version_last_updated" timestamp(3) with time zone,
  	"version_body" jsonb,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"version_meta_no_index" boolean DEFAULT false,
  	"version_meta_canonical" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__utility_pages_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "projects_blocks_content_layout_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "projects_blocks_rich_text_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "projects_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"content" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_blocks_image" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"image_id" integer,
  	"caption" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_blocks_content_layout" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_blocks_card_grid_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "projects_blocks_card_grid_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_hash" varchar,
  	"link_query" varchar
  );
  
  CREATE TABLE "projects_blocks_card_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_blocks_collection_list_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "projects_blocks_collection_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"source" "enum_projects_blocks_collection_list_source" DEFAULT 'posts',
  	"limit" numeric DEFAULT 3,
  	"category_id" integer,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_blocks_steps_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "projects_blocks_steps_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "projects_blocks_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_blocks_testimonials_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "projects_blocks_testimonials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"layout" "enum_projects_blocks_testimonials_layout" DEFAULT 'grid',
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_blocks_faq_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "projects_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_blocks_call_to_action_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "projects_blocks_call_to_action" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'center',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_blocks_form_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "projects_blocks_form" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"form_id" integer,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar,
  	"hero_variant" "enum_hero_layout" DEFAULT 'textOnly',
  	"hero_surface" "enum_section_surface" DEFAULT 'default',
  	"hero_eyebrow" varchar,
  	"hero_heading" jsonb,
  	"hero_subheading" varchar,
  	"hero_image_id" integer,
  	"hero_cta_type" "enum_link_type" DEFAULT 'reference',
  	"hero_cta_new_tab" boolean,
  	"hero_cta_fixed_page" "enum_link_fixed_page",
  	"hero_cta_url" varchar,
  	"hero_cta_label" varchar,
  	"hero_cta_hash" varchar,
  	"hero_cta_query" varchar,
  	"hero_cta_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"summary" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"meta_no_index" boolean DEFAULT false,
  	"meta_canonical" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_projects_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "projects_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"utility_pages_id" integer,
  	"posts_id" integer,
  	"projects_id" integer,
  	"documents_id" integer,
  	"testimonials_id" integer,
  	"faqs_id" integer
  );
  
  CREATE TABLE "_projects_v_blocks_content_layout_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_rich_text_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"content" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_image" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"image_id" integer,
  	"caption" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_content_layout" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_card_grid_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_card_grid_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_card_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_collection_list_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_collection_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"source" "enum__projects_v_blocks_collection_list_source" DEFAULT 'posts',
  	"limit" numeric DEFAULT 3,
  	"category_id" integer,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_steps_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_steps_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_testimonials_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_testimonials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"layout" "enum__projects_v_blocks_testimonials_layout" DEFAULT 'grid',
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_faq_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_call_to_action_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_call_to_action" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'center',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_form_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_form" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"form_id" integer,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_generate_slug" boolean DEFAULT true,
  	"version_slug" varchar,
  	"version_hero_variant" "enum_hero_layout" DEFAULT 'textOnly',
  	"version_hero_surface" "enum_section_surface" DEFAULT 'default',
  	"version_hero_eyebrow" varchar,
  	"version_hero_heading" jsonb,
  	"version_hero_subheading" varchar,
  	"version_hero_image_id" integer,
  	"version_hero_cta_type" "enum_link_type" DEFAULT 'reference',
  	"version_hero_cta_new_tab" boolean,
  	"version_hero_cta_fixed_page" "enum_link_fixed_page",
  	"version_hero_cta_url" varchar,
  	"version_hero_cta_label" varchar,
  	"version_hero_cta_hash" varchar,
  	"version_hero_cta_query" varchar,
  	"version_hero_cta_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"version_summary" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"version_meta_no_index" boolean DEFAULT false,
  	"version_meta_canonical" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__projects_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_projects_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"utility_pages_id" integer,
  	"posts_id" integer,
  	"projects_id" integer,
  	"documents_id" integer,
  	"testimonials_id" integer,
  	"faqs_id" integer
  );
  
  CREATE TABLE "authors" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" varchar,
  	"photo_id" integer,
  	"bio" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_authors_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_authors_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_name" varchar,
  	"version_role" varchar,
  	"version_photo_id" integer,
  	"version_bio" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__authors_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "faqs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_faqs_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_faqs_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_question" varchar,
  	"version_answer" jsonb,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__faqs_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "testimonials" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"quote" varchar,
  	"name" varchar,
  	"title" varchar,
  	"photo_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_testimonials_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_testimonials_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_quote" varchar,
  	"version_name" varchar,
  	"version_title" varchar,
  	"version_photo_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__testimonials_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "forms_fields_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar
  );
  
  CREATE TABLE "forms_fields" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"type" "enum_forms_fields_type" DEFAULT 'text',
  	"help" varchar,
  	"required" boolean,
  	"half_width" boolean
  );
  
  CREATE TABLE "forms_recipients" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"email" varchar
  );
  
  CREATE TABLE "forms" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"submit_label" varchar DEFAULT 'Send',
  	"confirmation" varchar DEFAULT 'Thanks! We’ll be in touch soon.',
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_forms_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_forms_v_version_fields_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_forms_v_version_fields" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"type" "enum__forms_v_version_fields_type" DEFAULT 'text',
  	"help" varchar,
  	"required" boolean,
  	"half_width" boolean,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_forms_v_version_recipients" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"email" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_forms_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_submit_label" varchar DEFAULT 'Send',
  	"version_confirmation" varchar DEFAULT 'Thanks! We’ll be in touch soon.',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__forms_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "form_submissions_answers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"value" varchar
  );
  
  CREATE TABLE "form_submissions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"from" varchar,
  	"form_title" varchar,
  	"form_id" integer,
  	"page" varchar,
  	"email_status" "enum_form_submissions_email_status",
  	"sender" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "redirects" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"from" varchar NOT NULL,
  	"to_type" "enum_link_type" DEFAULT 'reference',
  	"to_new_tab" boolean,
  	"to_fixed_page" "enum_link_fixed_page",
  	"to_url" varchar,
  	"to_hash" varchar,
  	"to_query" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "redirects_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"utility_pages_id" integer,
  	"posts_id" integer,
  	"projects_id" integer,
  	"documents_id" integer
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer,
  	"media_id" integer,
  	"documents_id" integer,
  	"categories_id" integer,
  	"posts_id" integer,
  	"pages_id" integer,
  	"utility_pages_id" integer,
  	"projects_id" integer,
  	"authors_id" integer,
  	"faqs_id" integer,
  	"testimonials_id" integer,
  	"forms_id" integer,
  	"form_submissions_id" integer,
  	"redirects_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "home_blocks_content_layout_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "home_blocks_rich_text_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "home_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"content" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_image" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"image_id" integer,
  	"caption" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_content_layout" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_card_grid_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "home_blocks_card_grid_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_hash" varchar,
  	"link_query" varchar
  );
  
  CREATE TABLE "home_blocks_card_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_collection_list_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "home_blocks_collection_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"source" "enum_home_blocks_collection_list_source" DEFAULT 'posts',
  	"limit" numeric DEFAULT 3,
  	"category_id" integer,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_steps_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "home_blocks_steps_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "home_blocks_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_testimonials_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "home_blocks_testimonials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"layout" "enum_home_blocks_testimonials_layout" DEFAULT 'grid',
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_faq_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "home_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_call_to_action_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "home_blocks_call_to_action" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'center',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_form_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "home_blocks_form" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"form_id" integer,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_variant" "enum_hero_layout" DEFAULT 'textOnly',
  	"hero_surface" "enum_section_surface" DEFAULT 'default',
  	"hero_eyebrow" varchar,
  	"hero_heading" jsonb,
  	"hero_subheading" varchar,
  	"hero_image_id" integer,
  	"hero_cta_type" "enum_link_type" DEFAULT 'reference',
  	"hero_cta_new_tab" boolean,
  	"hero_cta_fixed_page" "enum_link_fixed_page",
  	"hero_cta_url" varchar,
  	"hero_cta_label" varchar,
  	"hero_cta_hash" varchar,
  	"hero_cta_query" varchar,
  	"hero_cta_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"meta_no_index" boolean DEFAULT false,
  	"meta_canonical" varchar,
  	"_status" "enum_home_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "home_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"utility_pages_id" integer,
  	"posts_id" integer,
  	"projects_id" integer,
  	"documents_id" integer,
  	"testimonials_id" integer,
  	"faqs_id" integer
  );
  
  CREATE TABLE "_home_v_blocks_content_layout_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_v_blocks_rich_text_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_v_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"content" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_image" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"image_id" integer,
  	"caption" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_content_layout" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_card_grid_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_v_blocks_card_grid_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_v_blocks_card_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_collection_list_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_v_blocks_collection_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"source" "enum__home_v_blocks_collection_list_source" DEFAULT 'posts',
  	"limit" numeric DEFAULT 3,
  	"category_id" integer,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_steps_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_v_blocks_steps_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_v_blocks_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_testimonials_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_v_blocks_testimonials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"layout" "enum__home_v_blocks_testimonials_layout" DEFAULT 'grid',
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_faq_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_v_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_call_to_action_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_v_blocks_call_to_action" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'center',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_form_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_v_blocks_form" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"form_id" integer,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_hero_variant" "enum_hero_layout" DEFAULT 'textOnly',
  	"version_hero_surface" "enum_section_surface" DEFAULT 'default',
  	"version_hero_eyebrow" varchar,
  	"version_hero_heading" jsonb,
  	"version_hero_subheading" varchar,
  	"version_hero_image_id" integer,
  	"version_hero_cta_type" "enum_link_type" DEFAULT 'reference',
  	"version_hero_cta_new_tab" boolean,
  	"version_hero_cta_fixed_page" "enum_link_fixed_page",
  	"version_hero_cta_url" varchar,
  	"version_hero_cta_label" varchar,
  	"version_hero_cta_hash" varchar,
  	"version_hero_cta_query" varchar,
  	"version_hero_cta_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"version_meta_no_index" boolean DEFAULT false,
  	"version_meta_canonical" varchar,
  	"version__status" "enum__home_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_home_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"utility_pages_id" integer,
  	"posts_id" integer,
  	"projects_id" integer,
  	"documents_id" integer,
  	"testimonials_id" integer,
  	"faqs_id" integer
  );
  
  CREATE TABLE "posts_page_blocks_content_layout_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "posts_page_blocks_rich_text_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "posts_page_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"content" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "posts_page_blocks_image" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"image_id" integer,
  	"caption" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "posts_page_blocks_content_layout" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "posts_page_blocks_card_grid_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "posts_page_blocks_card_grid_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_hash" varchar,
  	"link_query" varchar
  );
  
  CREATE TABLE "posts_page_blocks_card_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "posts_page_blocks_collection_list_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "posts_page_blocks_collection_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"source" "enum_posts_page_blocks_collection_list_source" DEFAULT 'posts',
  	"limit" numeric DEFAULT 3,
  	"category_id" integer,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "posts_page_blocks_steps_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "posts_page_blocks_steps_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "posts_page_blocks_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "posts_page_blocks_testimonials_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "posts_page_blocks_testimonials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"layout" "enum_posts_page_blocks_testimonials_layout" DEFAULT 'grid',
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "posts_page_blocks_faq_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "posts_page_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "posts_page_blocks_call_to_action_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "posts_page_blocks_call_to_action" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'center',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "posts_page_blocks_form_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "posts_page_blocks_form" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"form_id" integer,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "posts_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar DEFAULT 'Posts',
  	"hero_variant" "enum_hero_layout" DEFAULT 'textOnly',
  	"hero_surface" "enum_section_surface" DEFAULT 'default',
  	"hero_eyebrow" varchar,
  	"hero_heading" jsonb,
  	"hero_subheading" varchar,
  	"hero_image_id" integer,
  	"hero_cta_type" "enum_link_type" DEFAULT 'reference',
  	"hero_cta_new_tab" boolean,
  	"hero_cta_fixed_page" "enum_link_fixed_page",
  	"hero_cta_url" varchar,
  	"hero_cta_label" varchar,
  	"hero_cta_hash" varchar,
  	"hero_cta_query" varchar,
  	"hero_cta_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"meta_no_index" boolean DEFAULT false,
  	"meta_canonical" varchar,
  	"_status" "enum_posts_page_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "posts_page_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"utility_pages_id" integer,
  	"posts_id" integer,
  	"projects_id" integer,
  	"documents_id" integer,
  	"testimonials_id" integer,
  	"faqs_id" integer
  );
  
  CREATE TABLE "_posts_page_v_blocks_content_layout_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_posts_page_v_blocks_rich_text_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_posts_page_v_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"content" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_posts_page_v_blocks_image" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"image_id" integer,
  	"caption" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_posts_page_v_blocks_content_layout" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_posts_page_v_blocks_card_grid_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_posts_page_v_blocks_card_grid_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_posts_page_v_blocks_card_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_posts_page_v_blocks_collection_list_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_posts_page_v_blocks_collection_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"source" "enum__posts_page_v_blocks_collection_list_source" DEFAULT 'posts',
  	"limit" numeric DEFAULT 3,
  	"category_id" integer,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_posts_page_v_blocks_steps_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_posts_page_v_blocks_steps_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_posts_page_v_blocks_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_posts_page_v_blocks_testimonials_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_posts_page_v_blocks_testimonials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"layout" "enum__posts_page_v_blocks_testimonials_layout" DEFAULT 'grid',
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_posts_page_v_blocks_faq_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_posts_page_v_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_posts_page_v_blocks_call_to_action_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_posts_page_v_blocks_call_to_action" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'center',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_posts_page_v_blocks_form_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_posts_page_v_blocks_form" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"form_id" integer,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_posts_page_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_title" varchar DEFAULT 'Posts',
  	"version_hero_variant" "enum_hero_layout" DEFAULT 'textOnly',
  	"version_hero_surface" "enum_section_surface" DEFAULT 'default',
  	"version_hero_eyebrow" varchar,
  	"version_hero_heading" jsonb,
  	"version_hero_subheading" varchar,
  	"version_hero_image_id" integer,
  	"version_hero_cta_type" "enum_link_type" DEFAULT 'reference',
  	"version_hero_cta_new_tab" boolean,
  	"version_hero_cta_fixed_page" "enum_link_fixed_page",
  	"version_hero_cta_url" varchar,
  	"version_hero_cta_label" varchar,
  	"version_hero_cta_hash" varchar,
  	"version_hero_cta_query" varchar,
  	"version_hero_cta_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"version_meta_no_index" boolean DEFAULT false,
  	"version_meta_canonical" varchar,
  	"version__status" "enum__posts_page_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_posts_page_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"utility_pages_id" integer,
  	"posts_id" integer,
  	"projects_id" integer,
  	"documents_id" integer,
  	"testimonials_id" integer,
  	"faqs_id" integer
  );
  
  CREATE TABLE "projects_page_blocks_content_layout_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "projects_page_blocks_rich_text_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "projects_page_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"content" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_page_blocks_image" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"image_id" integer,
  	"caption" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_page_blocks_content_layout" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_page_blocks_card_grid_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "projects_page_blocks_card_grid_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_hash" varchar,
  	"link_query" varchar
  );
  
  CREATE TABLE "projects_page_blocks_card_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_page_blocks_collection_list_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "projects_page_blocks_collection_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"source" "enum_projects_page_blocks_collection_list_source" DEFAULT 'posts',
  	"limit" numeric DEFAULT 3,
  	"category_id" integer,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_page_blocks_steps_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "projects_page_blocks_steps_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "projects_page_blocks_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_page_blocks_testimonials_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "projects_page_blocks_testimonials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"layout" "enum_projects_page_blocks_testimonials_layout" DEFAULT 'grid',
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_page_blocks_faq_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "projects_page_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_page_blocks_call_to_action_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "projects_page_blocks_call_to_action" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'center',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_page_blocks_form_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary'
  );
  
  CREATE TABLE "projects_page_blocks_form" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"form_id" integer,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar DEFAULT 'Projects',
  	"hero_variant" "enum_hero_layout" DEFAULT 'textOnly',
  	"hero_surface" "enum_section_surface" DEFAULT 'default',
  	"hero_eyebrow" varchar,
  	"hero_heading" jsonb,
  	"hero_subheading" varchar,
  	"hero_image_id" integer,
  	"hero_cta_type" "enum_link_type" DEFAULT 'reference',
  	"hero_cta_new_tab" boolean,
  	"hero_cta_fixed_page" "enum_link_fixed_page",
  	"hero_cta_url" varchar,
  	"hero_cta_label" varchar,
  	"hero_cta_hash" varchar,
  	"hero_cta_query" varchar,
  	"hero_cta_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"meta_no_index" boolean DEFAULT false,
  	"meta_canonical" varchar,
  	"_status" "enum_projects_page_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "projects_page_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"utility_pages_id" integer,
  	"posts_id" integer,
  	"projects_id" integer,
  	"documents_id" integer,
  	"testimonials_id" integer,
  	"faqs_id" integer
  );
  
  CREATE TABLE "_projects_page_v_blocks_content_layout_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_page_v_blocks_rich_text_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_page_v_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"content" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_page_v_blocks_image" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"width" "enum_cell_width" DEFAULT 'equal',
  	"image_id" integer,
  	"caption" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_page_v_blocks_content_layout" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_page_v_blocks_card_grid_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_page_v_blocks_card_grid_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_page_v_blocks_card_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_page_v_blocks_collection_list_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_page_v_blocks_collection_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"source" "enum__projects_page_v_blocks_collection_list_source" DEFAULT 'posts',
  	"limit" numeric DEFAULT 3,
  	"category_id" integer,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_page_v_blocks_steps_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_page_v_blocks_steps_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_page_v_blocks_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_page_v_blocks_testimonials_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_page_v_blocks_testimonials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"layout" "enum__projects_page_v_blocks_testimonials_layout" DEFAULT 'grid',
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_page_v_blocks_faq_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_page_v_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_page_v_blocks_call_to_action_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_page_v_blocks_call_to_action" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'center',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_page_v_blocks_form_header_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar,
  	"link_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_page_v_blocks_form" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_eyebrow" varchar,
  	"header_layout" "enum_section_header_layout" DEFAULT 'left',
  	"header_heading" jsonb,
  	"header_intro" varchar,
  	"form_id" integer,
  	"section_surface" "enum_section_surface" DEFAULT 'default',
  	"section_anchor_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_page_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_title" varchar DEFAULT 'Projects',
  	"version_hero_variant" "enum_hero_layout" DEFAULT 'textOnly',
  	"version_hero_surface" "enum_section_surface" DEFAULT 'default',
  	"version_hero_eyebrow" varchar,
  	"version_hero_heading" jsonb,
  	"version_hero_subheading" varchar,
  	"version_hero_image_id" integer,
  	"version_hero_cta_type" "enum_link_type" DEFAULT 'reference',
  	"version_hero_cta_new_tab" boolean,
  	"version_hero_cta_fixed_page" "enum_link_fixed_page",
  	"version_hero_cta_url" varchar,
  	"version_hero_cta_label" varchar,
  	"version_hero_cta_hash" varchar,
  	"version_hero_cta_query" varchar,
  	"version_hero_cta_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"version_meta_no_index" boolean DEFAULT false,
  	"version_meta_canonical" varchar,
  	"version__status" "enum__projects_page_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_projects_page_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"utility_pages_id" integer,
  	"posts_id" integer,
  	"projects_id" integer,
  	"documents_id" integer,
  	"testimonials_id" integer,
  	"faqs_id" integer
  );
  
  CREATE TABLE "header_nav_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar
  );
  
  CREATE TABLE "header" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"cta_type" "enum_link_type" DEFAULT 'reference',
  	"cta_new_tab" boolean,
  	"cta_fixed_page" "enum_link_fixed_page",
  	"cta_url" varchar,
  	"cta_label" varchar,
  	"cta_hash" varchar,
  	"cta_query" varchar,
  	"cta_appearance" "enum_link_appearance" DEFAULT 'primary',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "header_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"utility_pages_id" integer,
  	"posts_id" integer,
  	"projects_id" integer,
  	"documents_id" integer
  );
  
  CREATE TABLE "footer_columns_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar
  );
  
  CREATE TABLE "footer_columns" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar
  );
  
  CREATE TABLE "footer_legal_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_fixed_page" "enum_link_fixed_page",
  	"link_url" varchar,
  	"link_label" varchar,
  	"link_hash" varchar,
  	"link_query" varchar
  );
  
  CREATE TABLE "footer" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"copyright" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "footer_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"utility_pages_id" integer,
  	"posts_id" integer,
  	"projects_id" integer,
  	"documents_id" integer
  );
  
  CREATE TABLE "site_settings_social_profiles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"site_name" varchar NOT NULL,
  	"title_template" varchar DEFAULT '%s',
  	"default_description" varchar,
  	"default_image_id" integer,
  	"favicon_id" integer,
  	"allow_indexing" boolean DEFAULT true,
  	"organization_name" varchar,
  	"logo_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_blocks_callout" ADD CONSTRAINT "posts_blocks_callout_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts" ADD CONSTRAINT "posts_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts" ADD CONSTRAINT "posts_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_utility_pages_fk" FOREIGN KEY ("utility_pages_id") REFERENCES "public"."utility_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_authors_fk" FOREIGN KEY ("authors_id") REFERENCES "public"."authors"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_categories_fk" FOREIGN KEY ("categories_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_blocks_callout" ADD CONSTRAINT "_posts_v_blocks_callout_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_parent_id_posts_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_hero_image_id_media_id_fk" FOREIGN KEY ("version_hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_utility_pages_fk" FOREIGN KEY ("utility_pages_id") REFERENCES "public"."utility_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_authors_fk" FOREIGN KEY ("authors_id") REFERENCES "public"."authors"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_categories_fk" FOREIGN KEY ("categories_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_content_layout_header_links" ADD CONSTRAINT "pages_blocks_content_layout_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_content_layout"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_rich_text_links" ADD CONSTRAINT "pages_blocks_rich_text_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_rich_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_rich_text" ADD CONSTRAINT "pages_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_image" ADD CONSTRAINT "pages_blocks_image_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_image" ADD CONSTRAINT "pages_blocks_image_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_content_layout" ADD CONSTRAINT "pages_blocks_content_layout_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_card_grid_header_links" ADD CONSTRAINT "pages_blocks_card_grid_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_card_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_card_grid_cards" ADD CONSTRAINT "pages_blocks_card_grid_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_card_grid_cards" ADD CONSTRAINT "pages_blocks_card_grid_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_card_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_card_grid" ADD CONSTRAINT "pages_blocks_card_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_collection_list_header_links" ADD CONSTRAINT "pages_blocks_collection_list_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_collection_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_collection_list" ADD CONSTRAINT "pages_blocks_collection_list_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_collection_list" ADD CONSTRAINT "pages_blocks_collection_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_steps_header_links" ADD CONSTRAINT "pages_blocks_steps_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_steps_steps" ADD CONSTRAINT "pages_blocks_steps_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_steps" ADD CONSTRAINT "pages_blocks_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_testimonials_header_links" ADD CONSTRAINT "pages_blocks_testimonials_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_testimonials" ADD CONSTRAINT "pages_blocks_testimonials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_faq_header_links" ADD CONSTRAINT "pages_blocks_faq_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_faq" ADD CONSTRAINT "pages_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_call_to_action_header_links" ADD CONSTRAINT "pages_blocks_call_to_action_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_call_to_action"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_call_to_action" ADD CONSTRAINT "pages_blocks_call_to_action_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_form_header_links" ADD CONSTRAINT "pages_blocks_form_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_form"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_form" ADD CONSTRAINT "pages_blocks_form_form_id_forms_id_fk" FOREIGN KEY ("form_id") REFERENCES "public"."forms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_form" ADD CONSTRAINT "pages_blocks_form_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_parent_id_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_utility_pages_fk" FOREIGN KEY ("utility_pages_id") REFERENCES "public"."utility_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_testimonials_fk" FOREIGN KEY ("testimonials_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_faqs_fk" FOREIGN KEY ("faqs_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_content_layout_header_links" ADD CONSTRAINT "_pages_v_blocks_content_layout_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_content_layout"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_rich_text_links" ADD CONSTRAINT "_pages_v_blocks_rich_text_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_rich_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_rich_text" ADD CONSTRAINT "_pages_v_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_image" ADD CONSTRAINT "_pages_v_blocks_image_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_image" ADD CONSTRAINT "_pages_v_blocks_image_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_content_layout" ADD CONSTRAINT "_pages_v_blocks_content_layout_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_card_grid_header_links" ADD CONSTRAINT "_pages_v_blocks_card_grid_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_card_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_card_grid_cards" ADD CONSTRAINT "_pages_v_blocks_card_grid_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_card_grid_cards" ADD CONSTRAINT "_pages_v_blocks_card_grid_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_card_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_card_grid" ADD CONSTRAINT "_pages_v_blocks_card_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_collection_list_header_links" ADD CONSTRAINT "_pages_v_blocks_collection_list_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_collection_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_collection_list" ADD CONSTRAINT "_pages_v_blocks_collection_list_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_collection_list" ADD CONSTRAINT "_pages_v_blocks_collection_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_steps_header_links" ADD CONSTRAINT "_pages_v_blocks_steps_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_steps_steps" ADD CONSTRAINT "_pages_v_blocks_steps_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_steps" ADD CONSTRAINT "_pages_v_blocks_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_testimonials_header_links" ADD CONSTRAINT "_pages_v_blocks_testimonials_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_testimonials" ADD CONSTRAINT "_pages_v_blocks_testimonials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_faq_header_links" ADD CONSTRAINT "_pages_v_blocks_faq_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_faq" ADD CONSTRAINT "_pages_v_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_call_to_action_header_links" ADD CONSTRAINT "_pages_v_blocks_call_to_action_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_call_to_action"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_call_to_action" ADD CONSTRAINT "_pages_v_blocks_call_to_action_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_form_header_links" ADD CONSTRAINT "_pages_v_blocks_form_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_form"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_form" ADD CONSTRAINT "_pages_v_blocks_form_form_id_forms_id_fk" FOREIGN KEY ("form_id") REFERENCES "public"."forms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_form" ADD CONSTRAINT "_pages_v_blocks_form_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_parent_id_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_version_hero_image_id_media_id_fk" FOREIGN KEY ("version_hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_version_parent_id_pages_id_fk" FOREIGN KEY ("version_parent_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_utility_pages_fk" FOREIGN KEY ("utility_pages_id") REFERENCES "public"."utility_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_testimonials_fk" FOREIGN KEY ("testimonials_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_faqs_fk" FOREIGN KEY ("faqs_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "utility_pages" ADD CONSTRAINT "utility_pages_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_utility_pages_v" ADD CONSTRAINT "_utility_pages_v_parent_id_utility_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."utility_pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_utility_pages_v" ADD CONSTRAINT "_utility_pages_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_blocks_content_layout_header_links" ADD CONSTRAINT "projects_blocks_content_layout_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_blocks_content_layout"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_rich_text_links" ADD CONSTRAINT "projects_blocks_rich_text_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_blocks_rich_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_rich_text" ADD CONSTRAINT "projects_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_image" ADD CONSTRAINT "projects_blocks_image_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_blocks_image" ADD CONSTRAINT "projects_blocks_image_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_content_layout" ADD CONSTRAINT "projects_blocks_content_layout_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_card_grid_header_links" ADD CONSTRAINT "projects_blocks_card_grid_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_blocks_card_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_card_grid_cards" ADD CONSTRAINT "projects_blocks_card_grid_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_blocks_card_grid_cards" ADD CONSTRAINT "projects_blocks_card_grid_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_blocks_card_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_card_grid" ADD CONSTRAINT "projects_blocks_card_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_collection_list_header_links" ADD CONSTRAINT "projects_blocks_collection_list_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_blocks_collection_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_collection_list" ADD CONSTRAINT "projects_blocks_collection_list_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_blocks_collection_list" ADD CONSTRAINT "projects_blocks_collection_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_steps_header_links" ADD CONSTRAINT "projects_blocks_steps_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_blocks_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_steps_steps" ADD CONSTRAINT "projects_blocks_steps_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_blocks_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_steps" ADD CONSTRAINT "projects_blocks_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_testimonials_header_links" ADD CONSTRAINT "projects_blocks_testimonials_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_blocks_testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_testimonials" ADD CONSTRAINT "projects_blocks_testimonials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_faq_header_links" ADD CONSTRAINT "projects_blocks_faq_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_faq" ADD CONSTRAINT "projects_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_call_to_action_header_links" ADD CONSTRAINT "projects_blocks_call_to_action_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_blocks_call_to_action"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_call_to_action" ADD CONSTRAINT "projects_blocks_call_to_action_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_form_header_links" ADD CONSTRAINT "projects_blocks_form_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_blocks_form"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_form" ADD CONSTRAINT "projects_blocks_form_form_id_forms_id_fk" FOREIGN KEY ("form_id") REFERENCES "public"."forms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_blocks_form" ADD CONSTRAINT "projects_blocks_form_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects" ADD CONSTRAINT "projects_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects" ADD CONSTRAINT "projects_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_rels" ADD CONSTRAINT "projects_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_rels" ADD CONSTRAINT "projects_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_rels" ADD CONSTRAINT "projects_rels_utility_pages_fk" FOREIGN KEY ("utility_pages_id") REFERENCES "public"."utility_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_rels" ADD CONSTRAINT "projects_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_rels" ADD CONSTRAINT "projects_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_rels" ADD CONSTRAINT "projects_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_rels" ADD CONSTRAINT "projects_rels_testimonials_fk" FOREIGN KEY ("testimonials_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_rels" ADD CONSTRAINT "projects_rels_faqs_fk" FOREIGN KEY ("faqs_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_content_layout_header_links" ADD CONSTRAINT "_projects_v_blocks_content_layout_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_blocks_content_layout"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_rich_text_links" ADD CONSTRAINT "_projects_v_blocks_rich_text_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_blocks_rich_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_rich_text" ADD CONSTRAINT "_projects_v_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_image" ADD CONSTRAINT "_projects_v_blocks_image_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_image" ADD CONSTRAINT "_projects_v_blocks_image_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_content_layout" ADD CONSTRAINT "_projects_v_blocks_content_layout_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_card_grid_header_links" ADD CONSTRAINT "_projects_v_blocks_card_grid_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_blocks_card_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_card_grid_cards" ADD CONSTRAINT "_projects_v_blocks_card_grid_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_card_grid_cards" ADD CONSTRAINT "_projects_v_blocks_card_grid_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_blocks_card_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_card_grid" ADD CONSTRAINT "_projects_v_blocks_card_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_collection_list_header_links" ADD CONSTRAINT "_projects_v_blocks_collection_list_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_blocks_collection_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_collection_list" ADD CONSTRAINT "_projects_v_blocks_collection_list_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_collection_list" ADD CONSTRAINT "_projects_v_blocks_collection_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_steps_header_links" ADD CONSTRAINT "_projects_v_blocks_steps_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_blocks_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_steps_steps" ADD CONSTRAINT "_projects_v_blocks_steps_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_blocks_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_steps" ADD CONSTRAINT "_projects_v_blocks_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_testimonials_header_links" ADD CONSTRAINT "_projects_v_blocks_testimonials_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_blocks_testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_testimonials" ADD CONSTRAINT "_projects_v_blocks_testimonials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_faq_header_links" ADD CONSTRAINT "_projects_v_blocks_faq_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_faq" ADD CONSTRAINT "_projects_v_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_call_to_action_header_links" ADD CONSTRAINT "_projects_v_blocks_call_to_action_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_blocks_call_to_action"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_call_to_action" ADD CONSTRAINT "_projects_v_blocks_call_to_action_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_form_header_links" ADD CONSTRAINT "_projects_v_blocks_form_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_blocks_form"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_form" ADD CONSTRAINT "_projects_v_blocks_form_form_id_forms_id_fk" FOREIGN KEY ("form_id") REFERENCES "public"."forms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_form" ADD CONSTRAINT "_projects_v_blocks_form_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_parent_id_projects_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_version_hero_image_id_media_id_fk" FOREIGN KEY ("version_hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_rels" ADD CONSTRAINT "_projects_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_rels" ADD CONSTRAINT "_projects_v_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_rels" ADD CONSTRAINT "_projects_v_rels_utility_pages_fk" FOREIGN KEY ("utility_pages_id") REFERENCES "public"."utility_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_rels" ADD CONSTRAINT "_projects_v_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_rels" ADD CONSTRAINT "_projects_v_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_rels" ADD CONSTRAINT "_projects_v_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_rels" ADD CONSTRAINT "_projects_v_rels_testimonials_fk" FOREIGN KEY ("testimonials_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_rels" ADD CONSTRAINT "_projects_v_rels_faqs_fk" FOREIGN KEY ("faqs_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "authors" ADD CONSTRAINT "authors_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_authors_v" ADD CONSTRAINT "_authors_v_parent_id_authors_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."authors"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_authors_v" ADD CONSTRAINT "_authors_v_version_photo_id_media_id_fk" FOREIGN KEY ("version_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_faqs_v" ADD CONSTRAINT "_faqs_v_parent_id_faqs_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."faqs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_testimonials_v" ADD CONSTRAINT "_testimonials_v_parent_id_testimonials_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."testimonials"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_testimonials_v" ADD CONSTRAINT "_testimonials_v_version_photo_id_media_id_fk" FOREIGN KEY ("version_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "forms_fields_options" ADD CONSTRAINT "forms_fields_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms_fields"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_fields" ADD CONSTRAINT "forms_fields_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_recipients" ADD CONSTRAINT "forms_recipients_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_forms_v_version_fields_options" ADD CONSTRAINT "_forms_v_version_fields_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_forms_v_version_fields"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_forms_v_version_fields" ADD CONSTRAINT "_forms_v_version_fields_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_forms_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_forms_v_version_recipients" ADD CONSTRAINT "_forms_v_version_recipients_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_forms_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_forms_v" ADD CONSTRAINT "_forms_v_parent_id_forms_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."forms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "form_submissions_answers" ADD CONSTRAINT "form_submissions_answers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."form_submissions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "form_submissions" ADD CONSTRAINT "form_submissions_form_id_forms_id_fk" FOREIGN KEY ("form_id") REFERENCES "public"."forms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."redirects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_utility_pages_fk" FOREIGN KEY ("utility_pages_id") REFERENCES "public"."utility_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_categories_fk" FOREIGN KEY ("categories_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_utility_pages_fk" FOREIGN KEY ("utility_pages_id") REFERENCES "public"."utility_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_authors_fk" FOREIGN KEY ("authors_id") REFERENCES "public"."authors"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_faqs_fk" FOREIGN KEY ("faqs_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_testimonials_fk" FOREIGN KEY ("testimonials_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_forms_fk" FOREIGN KEY ("forms_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_form_submissions_fk" FOREIGN KEY ("form_submissions_id") REFERENCES "public"."form_submissions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_redirects_fk" FOREIGN KEY ("redirects_id") REFERENCES "public"."redirects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_content_layout_header_links" ADD CONSTRAINT "home_blocks_content_layout_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_blocks_content_layout"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_rich_text_links" ADD CONSTRAINT "home_blocks_rich_text_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_blocks_rich_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_rich_text" ADD CONSTRAINT "home_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_image" ADD CONSTRAINT "home_blocks_image_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_image" ADD CONSTRAINT "home_blocks_image_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_content_layout" ADD CONSTRAINT "home_blocks_content_layout_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_card_grid_header_links" ADD CONSTRAINT "home_blocks_card_grid_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_blocks_card_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_card_grid_cards" ADD CONSTRAINT "home_blocks_card_grid_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_card_grid_cards" ADD CONSTRAINT "home_blocks_card_grid_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_blocks_card_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_card_grid" ADD CONSTRAINT "home_blocks_card_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_collection_list_header_links" ADD CONSTRAINT "home_blocks_collection_list_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_blocks_collection_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_collection_list" ADD CONSTRAINT "home_blocks_collection_list_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_collection_list" ADD CONSTRAINT "home_blocks_collection_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_steps_header_links" ADD CONSTRAINT "home_blocks_steps_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_blocks_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_steps_steps" ADD CONSTRAINT "home_blocks_steps_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_blocks_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_steps" ADD CONSTRAINT "home_blocks_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_testimonials_header_links" ADD CONSTRAINT "home_blocks_testimonials_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_blocks_testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_testimonials" ADD CONSTRAINT "home_blocks_testimonials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_faq_header_links" ADD CONSTRAINT "home_blocks_faq_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_faq" ADD CONSTRAINT "home_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_call_to_action_header_links" ADD CONSTRAINT "home_blocks_call_to_action_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_blocks_call_to_action"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_call_to_action" ADD CONSTRAINT "home_blocks_call_to_action_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_form_header_links" ADD CONSTRAINT "home_blocks_form_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_blocks_form"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_form" ADD CONSTRAINT "home_blocks_form_form_id_forms_id_fk" FOREIGN KEY ("form_id") REFERENCES "public"."forms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_form" ADD CONSTRAINT "home_blocks_form_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home" ADD CONSTRAINT "home_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home" ADD CONSTRAINT "home_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_rels" ADD CONSTRAINT "home_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_rels" ADD CONSTRAINT "home_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_rels" ADD CONSTRAINT "home_rels_utility_pages_fk" FOREIGN KEY ("utility_pages_id") REFERENCES "public"."utility_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_rels" ADD CONSTRAINT "home_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_rels" ADD CONSTRAINT "home_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_rels" ADD CONSTRAINT "home_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_rels" ADD CONSTRAINT "home_rels_testimonials_fk" FOREIGN KEY ("testimonials_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_rels" ADD CONSTRAINT "home_rels_faqs_fk" FOREIGN KEY ("faqs_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_content_layout_header_links" ADD CONSTRAINT "_home_v_blocks_content_layout_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v_blocks_content_layout"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_rich_text_links" ADD CONSTRAINT "_home_v_blocks_rich_text_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v_blocks_rich_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_rich_text" ADD CONSTRAINT "_home_v_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_image" ADD CONSTRAINT "_home_v_blocks_image_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_image" ADD CONSTRAINT "_home_v_blocks_image_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_content_layout" ADD CONSTRAINT "_home_v_blocks_content_layout_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_card_grid_header_links" ADD CONSTRAINT "_home_v_blocks_card_grid_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v_blocks_card_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_card_grid_cards" ADD CONSTRAINT "_home_v_blocks_card_grid_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_card_grid_cards" ADD CONSTRAINT "_home_v_blocks_card_grid_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v_blocks_card_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_card_grid" ADD CONSTRAINT "_home_v_blocks_card_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_collection_list_header_links" ADD CONSTRAINT "_home_v_blocks_collection_list_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v_blocks_collection_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_collection_list" ADD CONSTRAINT "_home_v_blocks_collection_list_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_collection_list" ADD CONSTRAINT "_home_v_blocks_collection_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_steps_header_links" ADD CONSTRAINT "_home_v_blocks_steps_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v_blocks_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_steps_steps" ADD CONSTRAINT "_home_v_blocks_steps_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v_blocks_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_steps" ADD CONSTRAINT "_home_v_blocks_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_testimonials_header_links" ADD CONSTRAINT "_home_v_blocks_testimonials_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v_blocks_testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_testimonials" ADD CONSTRAINT "_home_v_blocks_testimonials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_faq_header_links" ADD CONSTRAINT "_home_v_blocks_faq_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_faq" ADD CONSTRAINT "_home_v_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_call_to_action_header_links" ADD CONSTRAINT "_home_v_blocks_call_to_action_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v_blocks_call_to_action"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_call_to_action" ADD CONSTRAINT "_home_v_blocks_call_to_action_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_form_header_links" ADD CONSTRAINT "_home_v_blocks_form_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v_blocks_form"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_form" ADD CONSTRAINT "_home_v_blocks_form_form_id_forms_id_fk" FOREIGN KEY ("form_id") REFERENCES "public"."forms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_form" ADD CONSTRAINT "_home_v_blocks_form_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v" ADD CONSTRAINT "_home_v_version_hero_image_id_media_id_fk" FOREIGN KEY ("version_hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v" ADD CONSTRAINT "_home_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_rels" ADD CONSTRAINT "_home_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_rels" ADD CONSTRAINT "_home_v_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_rels" ADD CONSTRAINT "_home_v_rels_utility_pages_fk" FOREIGN KEY ("utility_pages_id") REFERENCES "public"."utility_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_rels" ADD CONSTRAINT "_home_v_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_rels" ADD CONSTRAINT "_home_v_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_rels" ADD CONSTRAINT "_home_v_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_rels" ADD CONSTRAINT "_home_v_rels_testimonials_fk" FOREIGN KEY ("testimonials_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_rels" ADD CONSTRAINT "_home_v_rels_faqs_fk" FOREIGN KEY ("faqs_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page_blocks_content_layout_header_links" ADD CONSTRAINT "posts_page_blocks_content_layout_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts_page_blocks_content_layout"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page_blocks_rich_text_links" ADD CONSTRAINT "posts_page_blocks_rich_text_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts_page_blocks_rich_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page_blocks_rich_text" ADD CONSTRAINT "posts_page_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page_blocks_image" ADD CONSTRAINT "posts_page_blocks_image_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts_page_blocks_image" ADD CONSTRAINT "posts_page_blocks_image_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page_blocks_content_layout" ADD CONSTRAINT "posts_page_blocks_content_layout_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page_blocks_card_grid_header_links" ADD CONSTRAINT "posts_page_blocks_card_grid_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts_page_blocks_card_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page_blocks_card_grid_cards" ADD CONSTRAINT "posts_page_blocks_card_grid_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts_page_blocks_card_grid_cards" ADD CONSTRAINT "posts_page_blocks_card_grid_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts_page_blocks_card_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page_blocks_card_grid" ADD CONSTRAINT "posts_page_blocks_card_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page_blocks_collection_list_header_links" ADD CONSTRAINT "posts_page_blocks_collection_list_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts_page_blocks_collection_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page_blocks_collection_list" ADD CONSTRAINT "posts_page_blocks_collection_list_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts_page_blocks_collection_list" ADD CONSTRAINT "posts_page_blocks_collection_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page_blocks_steps_header_links" ADD CONSTRAINT "posts_page_blocks_steps_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts_page_blocks_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page_blocks_steps_steps" ADD CONSTRAINT "posts_page_blocks_steps_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts_page_blocks_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page_blocks_steps" ADD CONSTRAINT "posts_page_blocks_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page_blocks_testimonials_header_links" ADD CONSTRAINT "posts_page_blocks_testimonials_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts_page_blocks_testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page_blocks_testimonials" ADD CONSTRAINT "posts_page_blocks_testimonials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page_blocks_faq_header_links" ADD CONSTRAINT "posts_page_blocks_faq_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts_page_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page_blocks_faq" ADD CONSTRAINT "posts_page_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page_blocks_call_to_action_header_links" ADD CONSTRAINT "posts_page_blocks_call_to_action_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts_page_blocks_call_to_action"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page_blocks_call_to_action" ADD CONSTRAINT "posts_page_blocks_call_to_action_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page_blocks_form_header_links" ADD CONSTRAINT "posts_page_blocks_form_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts_page_blocks_form"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page_blocks_form" ADD CONSTRAINT "posts_page_blocks_form_form_id_forms_id_fk" FOREIGN KEY ("form_id") REFERENCES "public"."forms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts_page_blocks_form" ADD CONSTRAINT "posts_page_blocks_form_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page" ADD CONSTRAINT "posts_page_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts_page" ADD CONSTRAINT "posts_page_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts_page_rels" ADD CONSTRAINT "posts_page_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."posts_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page_rels" ADD CONSTRAINT "posts_page_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page_rels" ADD CONSTRAINT "posts_page_rels_utility_pages_fk" FOREIGN KEY ("utility_pages_id") REFERENCES "public"."utility_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page_rels" ADD CONSTRAINT "posts_page_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page_rels" ADD CONSTRAINT "posts_page_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page_rels" ADD CONSTRAINT "posts_page_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page_rels" ADD CONSTRAINT "posts_page_rels_testimonials_fk" FOREIGN KEY ("testimonials_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_page_rels" ADD CONSTRAINT "posts_page_rels_faqs_fk" FOREIGN KEY ("faqs_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v_blocks_content_layout_header_links" ADD CONSTRAINT "_posts_page_v_blocks_content_layout_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_page_v_blocks_content_layout"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v_blocks_rich_text_links" ADD CONSTRAINT "_posts_page_v_blocks_rich_text_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_page_v_blocks_rich_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v_blocks_rich_text" ADD CONSTRAINT "_posts_page_v_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v_blocks_image" ADD CONSTRAINT "_posts_page_v_blocks_image_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_page_v_blocks_image" ADD CONSTRAINT "_posts_page_v_blocks_image_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v_blocks_content_layout" ADD CONSTRAINT "_posts_page_v_blocks_content_layout_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v_blocks_card_grid_header_links" ADD CONSTRAINT "_posts_page_v_blocks_card_grid_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_page_v_blocks_card_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v_blocks_card_grid_cards" ADD CONSTRAINT "_posts_page_v_blocks_card_grid_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_page_v_blocks_card_grid_cards" ADD CONSTRAINT "_posts_page_v_blocks_card_grid_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_page_v_blocks_card_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v_blocks_card_grid" ADD CONSTRAINT "_posts_page_v_blocks_card_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v_blocks_collection_list_header_links" ADD CONSTRAINT "_posts_page_v_blocks_collection_list_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_page_v_blocks_collection_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v_blocks_collection_list" ADD CONSTRAINT "_posts_page_v_blocks_collection_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v_blocks_collection_list" ADD CONSTRAINT "_posts_page_v_blocks_collection_list_category_id_ca_465960f1_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_page_v_blocks_steps_header_links" ADD CONSTRAINT "_posts_page_v_blocks_steps_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_page_v_blocks_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v_blocks_steps_steps" ADD CONSTRAINT "_posts_page_v_blocks_steps_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_page_v_blocks_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v_blocks_steps" ADD CONSTRAINT "_posts_page_v_blocks_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v_blocks_testimonials_header_links" ADD CONSTRAINT "_posts_page_v_blocks_testimonials_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_page_v_blocks_testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v_blocks_testimonials" ADD CONSTRAINT "_posts_page_v_blocks_testimonials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v_blocks_faq_header_links" ADD CONSTRAINT "_posts_page_v_blocks_faq_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_page_v_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v_blocks_faq" ADD CONSTRAINT "_posts_page_v_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v_blocks_call_to_action_header_links" ADD CONSTRAINT "_posts_page_v_blocks_call_to_action_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_page_v_blocks_call_to_action"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v_blocks_call_to_action" ADD CONSTRAINT "_posts_page_v_blocks_call_to_action_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v_blocks_form_header_links" ADD CONSTRAINT "_posts_page_v_blocks_form_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_page_v_blocks_form"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v_blocks_form" ADD CONSTRAINT "_posts_page_v_blocks_form_form_id_forms_id_fk" FOREIGN KEY ("form_id") REFERENCES "public"."forms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_page_v_blocks_form" ADD CONSTRAINT "_posts_page_v_blocks_form_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v" ADD CONSTRAINT "_posts_page_v_version_hero_image_id_media_id_fk" FOREIGN KEY ("version_hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_page_v" ADD CONSTRAINT "_posts_page_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_page_v_rels" ADD CONSTRAINT "_posts_page_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_posts_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v_rels" ADD CONSTRAINT "_posts_page_v_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v_rels" ADD CONSTRAINT "_posts_page_v_rels_utility_pages_fk" FOREIGN KEY ("utility_pages_id") REFERENCES "public"."utility_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v_rels" ADD CONSTRAINT "_posts_page_v_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v_rels" ADD CONSTRAINT "_posts_page_v_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v_rels" ADD CONSTRAINT "_posts_page_v_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v_rels" ADD CONSTRAINT "_posts_page_v_rels_testimonials_fk" FOREIGN KEY ("testimonials_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_page_v_rels" ADD CONSTRAINT "_posts_page_v_rels_faqs_fk" FOREIGN KEY ("faqs_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page_blocks_content_layout_header_links" ADD CONSTRAINT "projects_page_blocks_content_layout_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_page_blocks_content_layout"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page_blocks_rich_text_links" ADD CONSTRAINT "projects_page_blocks_rich_text_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_page_blocks_rich_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page_blocks_rich_text" ADD CONSTRAINT "projects_page_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page_blocks_image" ADD CONSTRAINT "projects_page_blocks_image_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_page_blocks_image" ADD CONSTRAINT "projects_page_blocks_image_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page_blocks_content_layout" ADD CONSTRAINT "projects_page_blocks_content_layout_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page_blocks_card_grid_header_links" ADD CONSTRAINT "projects_page_blocks_card_grid_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_page_blocks_card_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page_blocks_card_grid_cards" ADD CONSTRAINT "projects_page_blocks_card_grid_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_page_blocks_card_grid_cards" ADD CONSTRAINT "projects_page_blocks_card_grid_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_page_blocks_card_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page_blocks_card_grid" ADD CONSTRAINT "projects_page_blocks_card_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page_blocks_collection_list_header_links" ADD CONSTRAINT "projects_page_blocks_collection_list_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_page_blocks_collection_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page_blocks_collection_list" ADD CONSTRAINT "projects_page_blocks_collection_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page_blocks_collection_list" ADD CONSTRAINT "projects_page_blocks_collection_list_category_id_ca_29ccee3a_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_page_blocks_steps_header_links" ADD CONSTRAINT "projects_page_blocks_steps_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_page_blocks_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page_blocks_steps_steps" ADD CONSTRAINT "projects_page_blocks_steps_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_page_blocks_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page_blocks_steps" ADD CONSTRAINT "projects_page_blocks_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page_blocks_testimonials_header_links" ADD CONSTRAINT "projects_page_blocks_testimonials_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_page_blocks_testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page_blocks_testimonials" ADD CONSTRAINT "projects_page_blocks_testimonials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page_blocks_faq_header_links" ADD CONSTRAINT "projects_page_blocks_faq_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_page_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page_blocks_faq" ADD CONSTRAINT "projects_page_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page_blocks_call_to_action_header_links" ADD CONSTRAINT "projects_page_blocks_call_to_action_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_page_blocks_call_to_action"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page_blocks_call_to_action" ADD CONSTRAINT "projects_page_blocks_call_to_action_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page_blocks_form_header_links" ADD CONSTRAINT "projects_page_blocks_form_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_page_blocks_form"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page_blocks_form" ADD CONSTRAINT "projects_page_blocks_form_form_id_forms_id_fk" FOREIGN KEY ("form_id") REFERENCES "public"."forms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_page_blocks_form" ADD CONSTRAINT "projects_page_blocks_form_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page" ADD CONSTRAINT "projects_page_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_page" ADD CONSTRAINT "projects_page_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_page_rels" ADD CONSTRAINT "projects_page_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."projects_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page_rels" ADD CONSTRAINT "projects_page_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page_rels" ADD CONSTRAINT "projects_page_rels_utility_pages_fk" FOREIGN KEY ("utility_pages_id") REFERENCES "public"."utility_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page_rels" ADD CONSTRAINT "projects_page_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page_rels" ADD CONSTRAINT "projects_page_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page_rels" ADD CONSTRAINT "projects_page_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page_rels" ADD CONSTRAINT "projects_page_rels_testimonials_fk" FOREIGN KEY ("testimonials_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_page_rels" ADD CONSTRAINT "projects_page_rels_faqs_fk" FOREIGN KEY ("faqs_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v_blocks_content_layout_header_links" ADD CONSTRAINT "_projects_page_v_blocks_content_layout_header_links_2ed82bf6_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_page_v_blocks_content_layout"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v_blocks_rich_text_links" ADD CONSTRAINT "_projects_page_v_blocks_rich_text_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_page_v_blocks_rich_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v_blocks_rich_text" ADD CONSTRAINT "_projects_page_v_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v_blocks_image" ADD CONSTRAINT "_projects_page_v_blocks_image_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_page_v_blocks_image" ADD CONSTRAINT "_projects_page_v_blocks_image_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v_blocks_content_layout" ADD CONSTRAINT "_projects_page_v_blocks_content_layout_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v_blocks_card_grid_header_links" ADD CONSTRAINT "_projects_page_v_blocks_card_grid_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_page_v_blocks_card_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v_blocks_card_grid_cards" ADD CONSTRAINT "_projects_page_v_blocks_card_grid_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_page_v_blocks_card_grid_cards" ADD CONSTRAINT "_projects_page_v_blocks_card_grid_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_page_v_blocks_card_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v_blocks_card_grid" ADD CONSTRAINT "_projects_page_v_blocks_card_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v_blocks_collection_list_header_links" ADD CONSTRAINT "_projects_page_v_blocks_collection_list_header_link_d43ccec5_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_page_v_blocks_collection_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v_blocks_collection_list" ADD CONSTRAINT "_projects_page_v_blocks_collection_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v_blocks_collection_list" ADD CONSTRAINT "_projects_page_v_blocks_collection_list_category_id_0afef52a_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_page_v_blocks_steps_header_links" ADD CONSTRAINT "_projects_page_v_blocks_steps_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_page_v_blocks_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v_blocks_steps_steps" ADD CONSTRAINT "_projects_page_v_blocks_steps_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_page_v_blocks_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v_blocks_steps" ADD CONSTRAINT "_projects_page_v_blocks_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v_blocks_testimonials_header_links" ADD CONSTRAINT "_projects_page_v_blocks_testimonials_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_page_v_blocks_testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v_blocks_testimonials" ADD CONSTRAINT "_projects_page_v_blocks_testimonials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v_blocks_faq_header_links" ADD CONSTRAINT "_projects_page_v_blocks_faq_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_page_v_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v_blocks_faq" ADD CONSTRAINT "_projects_page_v_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v_blocks_call_to_action_header_links" ADD CONSTRAINT "_projects_page_v_blocks_call_to_action_header_links_5a74042d_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_page_v_blocks_call_to_action"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v_blocks_call_to_action" ADD CONSTRAINT "_projects_page_v_blocks_call_to_action_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v_blocks_form_header_links" ADD CONSTRAINT "_projects_page_v_blocks_form_header_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_page_v_blocks_form"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v_blocks_form" ADD CONSTRAINT "_projects_page_v_blocks_form_form_id_forms_id_fk" FOREIGN KEY ("form_id") REFERENCES "public"."forms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_page_v_blocks_form" ADD CONSTRAINT "_projects_page_v_blocks_form_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v" ADD CONSTRAINT "_projects_page_v_version_hero_image_id_media_id_fk" FOREIGN KEY ("version_hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_page_v" ADD CONSTRAINT "_projects_page_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_page_v_rels" ADD CONSTRAINT "_projects_page_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_projects_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v_rels" ADD CONSTRAINT "_projects_page_v_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v_rels" ADD CONSTRAINT "_projects_page_v_rels_utility_pages_fk" FOREIGN KEY ("utility_pages_id") REFERENCES "public"."utility_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v_rels" ADD CONSTRAINT "_projects_page_v_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v_rels" ADD CONSTRAINT "_projects_page_v_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v_rels" ADD CONSTRAINT "_projects_page_v_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v_rels" ADD CONSTRAINT "_projects_page_v_rels_testimonials_fk" FOREIGN KEY ("testimonials_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_page_v_rels" ADD CONSTRAINT "_projects_page_v_rels_faqs_fk" FOREIGN KEY ("faqs_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_nav_items" ADD CONSTRAINT "header_nav_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."header"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_rels" ADD CONSTRAINT "header_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."header"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_rels" ADD CONSTRAINT "header_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_rels" ADD CONSTRAINT "header_rels_utility_pages_fk" FOREIGN KEY ("utility_pages_id") REFERENCES "public"."utility_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_rels" ADD CONSTRAINT "header_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_rels" ADD CONSTRAINT "header_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_rels" ADD CONSTRAINT "header_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_columns_links" ADD CONSTRAINT "footer_columns_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer_columns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_columns" ADD CONSTRAINT "footer_columns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_legal_links" ADD CONSTRAINT "footer_legal_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_rels" ADD CONSTRAINT "footer_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_rels" ADD CONSTRAINT "footer_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_rels" ADD CONSTRAINT "footer_rels_utility_pages_fk" FOREIGN KEY ("utility_pages_id") REFERENCES "public"."utility_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_rels" ADD CONSTRAINT "footer_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_rels" ADD CONSTRAINT "footer_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_rels" ADD CONSTRAINT "footer_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_social_profiles" ADD CONSTRAINT "site_settings_social_profiles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_default_image_id_media_id_fk" FOREIGN KEY ("default_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_favicon_id_media_id_fk" FOREIGN KEY ("favicon_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_small_sizes_small_filename_idx" ON "media" USING btree ("sizes_small_filename");
  CREATE INDEX "media_sizes_medium_sizes_medium_filename_idx" ON "media" USING btree ("sizes_medium_filename");
  CREATE INDEX "media_sizes_large_sizes_large_filename_idx" ON "media" USING btree ("sizes_large_filename");
  CREATE INDEX "media_sizes_xlarge_sizes_xlarge_filename_idx" ON "media" USING btree ("sizes_xlarge_filename");
  CREATE INDEX "media_sizes_og_sizes_og_filename_idx" ON "media" USING btree ("sizes_og_filename");
  CREATE INDEX "documents_updated_at_idx" ON "documents" USING btree ("updated_at");
  CREATE INDEX "documents_created_at_idx" ON "documents" USING btree ("created_at");
  CREATE UNIQUE INDEX "documents_filename_idx" ON "documents" USING btree ("filename");
  CREATE UNIQUE INDEX "categories_slug_idx" ON "categories" USING btree ("slug");
  CREATE INDEX "categories_updated_at_idx" ON "categories" USING btree ("updated_at");
  CREATE INDEX "categories_created_at_idx" ON "categories" USING btree ("created_at");
  CREATE INDEX "posts_blocks_callout_order_idx" ON "posts_blocks_callout" USING btree ("_order");
  CREATE INDEX "posts_blocks_callout_parent_id_idx" ON "posts_blocks_callout" USING btree ("_parent_id");
  CREATE INDEX "posts_blocks_callout_path_idx" ON "posts_blocks_callout" USING btree ("_path");
  CREATE UNIQUE INDEX "posts_slug_idx" ON "posts" USING btree ("slug");
  CREATE INDEX "posts_hero_hero_image_idx" ON "posts" USING btree ("hero_image_id");
  CREATE INDEX "posts_meta_meta_image_idx" ON "posts" USING btree ("meta_image_id");
  CREATE INDEX "posts_updated_at_idx" ON "posts" USING btree ("updated_at");
  CREATE INDEX "posts_created_at_idx" ON "posts" USING btree ("created_at");
  CREATE INDEX "posts__status_idx" ON "posts" USING btree ("_status");
  CREATE INDEX "posts_rels_order_idx" ON "posts_rels" USING btree ("order");
  CREATE INDEX "posts_rels_parent_idx" ON "posts_rels" USING btree ("parent_id");
  CREATE INDEX "posts_rels_path_idx" ON "posts_rels" USING btree ("path");
  CREATE INDEX "posts_rels_pages_id_idx" ON "posts_rels" USING btree ("pages_id");
  CREATE INDEX "posts_rels_utility_pages_id_idx" ON "posts_rels" USING btree ("utility_pages_id");
  CREATE INDEX "posts_rels_posts_id_idx" ON "posts_rels" USING btree ("posts_id");
  CREATE INDEX "posts_rels_projects_id_idx" ON "posts_rels" USING btree ("projects_id");
  CREATE INDEX "posts_rels_documents_id_idx" ON "posts_rels" USING btree ("documents_id");
  CREATE INDEX "posts_rels_authors_id_idx" ON "posts_rels" USING btree ("authors_id");
  CREATE INDEX "posts_rels_categories_id_idx" ON "posts_rels" USING btree ("categories_id");
  CREATE INDEX "_posts_v_blocks_callout_order_idx" ON "_posts_v_blocks_callout" USING btree ("_order");
  CREATE INDEX "_posts_v_blocks_callout_parent_id_idx" ON "_posts_v_blocks_callout" USING btree ("_parent_id");
  CREATE INDEX "_posts_v_blocks_callout_path_idx" ON "_posts_v_blocks_callout" USING btree ("_path");
  CREATE INDEX "_posts_v_parent_idx" ON "_posts_v" USING btree ("parent_id");
  CREATE INDEX "_posts_v_version_version_slug_idx" ON "_posts_v" USING btree ("version_slug");
  CREATE INDEX "_posts_v_version_hero_version_hero_image_idx" ON "_posts_v" USING btree ("version_hero_image_id");
  CREATE INDEX "_posts_v_version_meta_version_meta_image_idx" ON "_posts_v" USING btree ("version_meta_image_id");
  CREATE INDEX "_posts_v_version_version_updated_at_idx" ON "_posts_v" USING btree ("version_updated_at");
  CREATE INDEX "_posts_v_version_version_created_at_idx" ON "_posts_v" USING btree ("version_created_at");
  CREATE INDEX "_posts_v_version_version__status_idx" ON "_posts_v" USING btree ("version__status");
  CREATE INDEX "_posts_v_created_at_idx" ON "_posts_v" USING btree ("created_at");
  CREATE INDEX "_posts_v_updated_at_idx" ON "_posts_v" USING btree ("updated_at");
  CREATE INDEX "_posts_v_latest_idx" ON "_posts_v" USING btree ("latest");
  CREATE INDEX "_posts_v_rels_order_idx" ON "_posts_v_rels" USING btree ("order");
  CREATE INDEX "_posts_v_rels_parent_idx" ON "_posts_v_rels" USING btree ("parent_id");
  CREATE INDEX "_posts_v_rels_path_idx" ON "_posts_v_rels" USING btree ("path");
  CREATE INDEX "_posts_v_rels_pages_id_idx" ON "_posts_v_rels" USING btree ("pages_id");
  CREATE INDEX "_posts_v_rels_utility_pages_id_idx" ON "_posts_v_rels" USING btree ("utility_pages_id");
  CREATE INDEX "_posts_v_rels_posts_id_idx" ON "_posts_v_rels" USING btree ("posts_id");
  CREATE INDEX "_posts_v_rels_projects_id_idx" ON "_posts_v_rels" USING btree ("projects_id");
  CREATE INDEX "_posts_v_rels_documents_id_idx" ON "_posts_v_rels" USING btree ("documents_id");
  CREATE INDEX "_posts_v_rels_authors_id_idx" ON "_posts_v_rels" USING btree ("authors_id");
  CREATE INDEX "_posts_v_rels_categories_id_idx" ON "_posts_v_rels" USING btree ("categories_id");
  CREATE INDEX "pages_blocks_content_layout_header_links_order_idx" ON "pages_blocks_content_layout_header_links" USING btree ("_order");
  CREATE INDEX "pages_blocks_content_layout_header_links_parent_id_idx" ON "pages_blocks_content_layout_header_links" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_rich_text_links_order_idx" ON "pages_blocks_rich_text_links" USING btree ("_order");
  CREATE INDEX "pages_blocks_rich_text_links_parent_id_idx" ON "pages_blocks_rich_text_links" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_rich_text_order_idx" ON "pages_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "pages_blocks_rich_text_parent_id_idx" ON "pages_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_rich_text_path_idx" ON "pages_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "pages_blocks_image_order_idx" ON "pages_blocks_image" USING btree ("_order");
  CREATE INDEX "pages_blocks_image_parent_id_idx" ON "pages_blocks_image" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_image_path_idx" ON "pages_blocks_image" USING btree ("_path");
  CREATE INDEX "pages_blocks_image_image_idx" ON "pages_blocks_image" USING btree ("image_id");
  CREATE INDEX "pages_blocks_content_layout_order_idx" ON "pages_blocks_content_layout" USING btree ("_order");
  CREATE INDEX "pages_blocks_content_layout_parent_id_idx" ON "pages_blocks_content_layout" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_content_layout_path_idx" ON "pages_blocks_content_layout" USING btree ("_path");
  CREATE INDEX "pages_blocks_card_grid_header_links_order_idx" ON "pages_blocks_card_grid_header_links" USING btree ("_order");
  CREATE INDEX "pages_blocks_card_grid_header_links_parent_id_idx" ON "pages_blocks_card_grid_header_links" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_card_grid_cards_order_idx" ON "pages_blocks_card_grid_cards" USING btree ("_order");
  CREATE INDEX "pages_blocks_card_grid_cards_parent_id_idx" ON "pages_blocks_card_grid_cards" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_card_grid_cards_image_idx" ON "pages_blocks_card_grid_cards" USING btree ("image_id");
  CREATE INDEX "pages_blocks_card_grid_order_idx" ON "pages_blocks_card_grid" USING btree ("_order");
  CREATE INDEX "pages_blocks_card_grid_parent_id_idx" ON "pages_blocks_card_grid" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_card_grid_path_idx" ON "pages_blocks_card_grid" USING btree ("_path");
  CREATE INDEX "pages_blocks_collection_list_header_links_order_idx" ON "pages_blocks_collection_list_header_links" USING btree ("_order");
  CREATE INDEX "pages_blocks_collection_list_header_links_parent_id_idx" ON "pages_blocks_collection_list_header_links" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_collection_list_order_idx" ON "pages_blocks_collection_list" USING btree ("_order");
  CREATE INDEX "pages_blocks_collection_list_parent_id_idx" ON "pages_blocks_collection_list" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_collection_list_path_idx" ON "pages_blocks_collection_list" USING btree ("_path");
  CREATE INDEX "pages_blocks_collection_list_category_idx" ON "pages_blocks_collection_list" USING btree ("category_id");
  CREATE INDEX "pages_blocks_steps_header_links_order_idx" ON "pages_blocks_steps_header_links" USING btree ("_order");
  CREATE INDEX "pages_blocks_steps_header_links_parent_id_idx" ON "pages_blocks_steps_header_links" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_steps_steps_order_idx" ON "pages_blocks_steps_steps" USING btree ("_order");
  CREATE INDEX "pages_blocks_steps_steps_parent_id_idx" ON "pages_blocks_steps_steps" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_steps_order_idx" ON "pages_blocks_steps" USING btree ("_order");
  CREATE INDEX "pages_blocks_steps_parent_id_idx" ON "pages_blocks_steps" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_steps_path_idx" ON "pages_blocks_steps" USING btree ("_path");
  CREATE INDEX "pages_blocks_testimonials_header_links_order_idx" ON "pages_blocks_testimonials_header_links" USING btree ("_order");
  CREATE INDEX "pages_blocks_testimonials_header_links_parent_id_idx" ON "pages_blocks_testimonials_header_links" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_testimonials_order_idx" ON "pages_blocks_testimonials" USING btree ("_order");
  CREATE INDEX "pages_blocks_testimonials_parent_id_idx" ON "pages_blocks_testimonials" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_testimonials_path_idx" ON "pages_blocks_testimonials" USING btree ("_path");
  CREATE INDEX "pages_blocks_faq_header_links_order_idx" ON "pages_blocks_faq_header_links" USING btree ("_order");
  CREATE INDEX "pages_blocks_faq_header_links_parent_id_idx" ON "pages_blocks_faq_header_links" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_faq_order_idx" ON "pages_blocks_faq" USING btree ("_order");
  CREATE INDEX "pages_blocks_faq_parent_id_idx" ON "pages_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_faq_path_idx" ON "pages_blocks_faq" USING btree ("_path");
  CREATE INDEX "pages_blocks_call_to_action_header_links_order_idx" ON "pages_blocks_call_to_action_header_links" USING btree ("_order");
  CREATE INDEX "pages_blocks_call_to_action_header_links_parent_id_idx" ON "pages_blocks_call_to_action_header_links" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_call_to_action_order_idx" ON "pages_blocks_call_to_action" USING btree ("_order");
  CREATE INDEX "pages_blocks_call_to_action_parent_id_idx" ON "pages_blocks_call_to_action" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_call_to_action_path_idx" ON "pages_blocks_call_to_action" USING btree ("_path");
  CREATE INDEX "pages_blocks_form_header_links_order_idx" ON "pages_blocks_form_header_links" USING btree ("_order");
  CREATE INDEX "pages_blocks_form_header_links_parent_id_idx" ON "pages_blocks_form_header_links" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_form_order_idx" ON "pages_blocks_form" USING btree ("_order");
  CREATE INDEX "pages_blocks_form_parent_id_idx" ON "pages_blocks_form" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_form_path_idx" ON "pages_blocks_form" USING btree ("_path");
  CREATE INDEX "pages_blocks_form_form_idx" ON "pages_blocks_form" USING btree ("form_id");
  CREATE INDEX "pages_slug_idx" ON "pages" USING btree ("slug");
  CREATE INDEX "pages_hero_hero_image_idx" ON "pages" USING btree ("hero_image_id");
  CREATE INDEX "pages_meta_meta_image_idx" ON "pages" USING btree ("meta_image_id");
  CREATE INDEX "pages_parent_idx" ON "pages" USING btree ("parent_id");
  CREATE INDEX "pages_updated_at_idx" ON "pages" USING btree ("updated_at");
  CREATE INDEX "pages_created_at_idx" ON "pages" USING btree ("created_at");
  CREATE INDEX "pages__status_idx" ON "pages" USING btree ("_status");
  CREATE INDEX "pages_rels_order_idx" ON "pages_rels" USING btree ("order");
  CREATE INDEX "pages_rels_parent_idx" ON "pages_rels" USING btree ("parent_id");
  CREATE INDEX "pages_rels_path_idx" ON "pages_rels" USING btree ("path");
  CREATE INDEX "pages_rels_pages_id_idx" ON "pages_rels" USING btree ("pages_id");
  CREATE INDEX "pages_rels_utility_pages_id_idx" ON "pages_rels" USING btree ("utility_pages_id");
  CREATE INDEX "pages_rels_posts_id_idx" ON "pages_rels" USING btree ("posts_id");
  CREATE INDEX "pages_rels_projects_id_idx" ON "pages_rels" USING btree ("projects_id");
  CREATE INDEX "pages_rels_documents_id_idx" ON "pages_rels" USING btree ("documents_id");
  CREATE INDEX "pages_rels_testimonials_id_idx" ON "pages_rels" USING btree ("testimonials_id");
  CREATE INDEX "pages_rels_faqs_id_idx" ON "pages_rels" USING btree ("faqs_id");
  CREATE INDEX "_pages_v_blocks_content_layout_header_links_order_idx" ON "_pages_v_blocks_content_layout_header_links" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_content_layout_header_links_parent_id_idx" ON "_pages_v_blocks_content_layout_header_links" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_rich_text_links_order_idx" ON "_pages_v_blocks_rich_text_links" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_rich_text_links_parent_id_idx" ON "_pages_v_blocks_rich_text_links" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_rich_text_order_idx" ON "_pages_v_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_rich_text_parent_id_idx" ON "_pages_v_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_rich_text_path_idx" ON "_pages_v_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_image_order_idx" ON "_pages_v_blocks_image" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_image_parent_id_idx" ON "_pages_v_blocks_image" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_image_path_idx" ON "_pages_v_blocks_image" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_image_image_idx" ON "_pages_v_blocks_image" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_content_layout_order_idx" ON "_pages_v_blocks_content_layout" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_content_layout_parent_id_idx" ON "_pages_v_blocks_content_layout" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_content_layout_path_idx" ON "_pages_v_blocks_content_layout" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_card_grid_header_links_order_idx" ON "_pages_v_blocks_card_grid_header_links" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_card_grid_header_links_parent_id_idx" ON "_pages_v_blocks_card_grid_header_links" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_card_grid_cards_order_idx" ON "_pages_v_blocks_card_grid_cards" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_card_grid_cards_parent_id_idx" ON "_pages_v_blocks_card_grid_cards" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_card_grid_cards_image_idx" ON "_pages_v_blocks_card_grid_cards" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_card_grid_order_idx" ON "_pages_v_blocks_card_grid" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_card_grid_parent_id_idx" ON "_pages_v_blocks_card_grid" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_card_grid_path_idx" ON "_pages_v_blocks_card_grid" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_collection_list_header_links_order_idx" ON "_pages_v_blocks_collection_list_header_links" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_collection_list_header_links_parent_id_idx" ON "_pages_v_blocks_collection_list_header_links" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_collection_list_order_idx" ON "_pages_v_blocks_collection_list" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_collection_list_parent_id_idx" ON "_pages_v_blocks_collection_list" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_collection_list_path_idx" ON "_pages_v_blocks_collection_list" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_collection_list_category_idx" ON "_pages_v_blocks_collection_list" USING btree ("category_id");
  CREATE INDEX "_pages_v_blocks_steps_header_links_order_idx" ON "_pages_v_blocks_steps_header_links" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_steps_header_links_parent_id_idx" ON "_pages_v_blocks_steps_header_links" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_steps_steps_order_idx" ON "_pages_v_blocks_steps_steps" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_steps_steps_parent_id_idx" ON "_pages_v_blocks_steps_steps" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_steps_order_idx" ON "_pages_v_blocks_steps" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_steps_parent_id_idx" ON "_pages_v_blocks_steps" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_steps_path_idx" ON "_pages_v_blocks_steps" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_testimonials_header_links_order_idx" ON "_pages_v_blocks_testimonials_header_links" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_testimonials_header_links_parent_id_idx" ON "_pages_v_blocks_testimonials_header_links" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_testimonials_order_idx" ON "_pages_v_blocks_testimonials" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_testimonials_parent_id_idx" ON "_pages_v_blocks_testimonials" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_testimonials_path_idx" ON "_pages_v_blocks_testimonials" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_faq_header_links_order_idx" ON "_pages_v_blocks_faq_header_links" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_faq_header_links_parent_id_idx" ON "_pages_v_blocks_faq_header_links" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_faq_order_idx" ON "_pages_v_blocks_faq" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_faq_parent_id_idx" ON "_pages_v_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_faq_path_idx" ON "_pages_v_blocks_faq" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_call_to_action_header_links_order_idx" ON "_pages_v_blocks_call_to_action_header_links" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_call_to_action_header_links_parent_id_idx" ON "_pages_v_blocks_call_to_action_header_links" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_call_to_action_order_idx" ON "_pages_v_blocks_call_to_action" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_call_to_action_parent_id_idx" ON "_pages_v_blocks_call_to_action" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_call_to_action_path_idx" ON "_pages_v_blocks_call_to_action" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_form_header_links_order_idx" ON "_pages_v_blocks_form_header_links" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_form_header_links_parent_id_idx" ON "_pages_v_blocks_form_header_links" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_form_order_idx" ON "_pages_v_blocks_form" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_form_parent_id_idx" ON "_pages_v_blocks_form" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_form_path_idx" ON "_pages_v_blocks_form" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_form_form_idx" ON "_pages_v_blocks_form" USING btree ("form_id");
  CREATE INDEX "_pages_v_parent_idx" ON "_pages_v" USING btree ("parent_id");
  CREATE INDEX "_pages_v_version_version_slug_idx" ON "_pages_v" USING btree ("version_slug");
  CREATE INDEX "_pages_v_version_hero_version_hero_image_idx" ON "_pages_v" USING btree ("version_hero_image_id");
  CREATE INDEX "_pages_v_version_meta_version_meta_image_idx" ON "_pages_v" USING btree ("version_meta_image_id");
  CREATE INDEX "_pages_v_version_version_parent_idx" ON "_pages_v" USING btree ("version_parent_id");
  CREATE INDEX "_pages_v_version_version_updated_at_idx" ON "_pages_v" USING btree ("version_updated_at");
  CREATE INDEX "_pages_v_version_version_created_at_idx" ON "_pages_v" USING btree ("version_created_at");
  CREATE INDEX "_pages_v_version_version__status_idx" ON "_pages_v" USING btree ("version__status");
  CREATE INDEX "_pages_v_created_at_idx" ON "_pages_v" USING btree ("created_at");
  CREATE INDEX "_pages_v_updated_at_idx" ON "_pages_v" USING btree ("updated_at");
  CREATE INDEX "_pages_v_latest_idx" ON "_pages_v" USING btree ("latest");
  CREATE INDEX "_pages_v_rels_order_idx" ON "_pages_v_rels" USING btree ("order");
  CREATE INDEX "_pages_v_rels_parent_idx" ON "_pages_v_rels" USING btree ("parent_id");
  CREATE INDEX "_pages_v_rels_path_idx" ON "_pages_v_rels" USING btree ("path");
  CREATE INDEX "_pages_v_rels_pages_id_idx" ON "_pages_v_rels" USING btree ("pages_id");
  CREATE INDEX "_pages_v_rels_utility_pages_id_idx" ON "_pages_v_rels" USING btree ("utility_pages_id");
  CREATE INDEX "_pages_v_rels_posts_id_idx" ON "_pages_v_rels" USING btree ("posts_id");
  CREATE INDEX "_pages_v_rels_projects_id_idx" ON "_pages_v_rels" USING btree ("projects_id");
  CREATE INDEX "_pages_v_rels_documents_id_idx" ON "_pages_v_rels" USING btree ("documents_id");
  CREATE INDEX "_pages_v_rels_testimonials_id_idx" ON "_pages_v_rels" USING btree ("testimonials_id");
  CREATE INDEX "_pages_v_rels_faqs_id_idx" ON "_pages_v_rels" USING btree ("faqs_id");
  CREATE UNIQUE INDEX "utility_pages_slug_idx" ON "utility_pages" USING btree ("slug");
  CREATE INDEX "utility_pages_meta_meta_image_idx" ON "utility_pages" USING btree ("meta_image_id");
  CREATE INDEX "utility_pages_updated_at_idx" ON "utility_pages" USING btree ("updated_at");
  CREATE INDEX "utility_pages_created_at_idx" ON "utility_pages" USING btree ("created_at");
  CREATE INDEX "utility_pages__status_idx" ON "utility_pages" USING btree ("_status");
  CREATE INDEX "_utility_pages_v_parent_idx" ON "_utility_pages_v" USING btree ("parent_id");
  CREATE INDEX "_utility_pages_v_version_version_slug_idx" ON "_utility_pages_v" USING btree ("version_slug");
  CREATE INDEX "_utility_pages_v_version_meta_version_meta_image_idx" ON "_utility_pages_v" USING btree ("version_meta_image_id");
  CREATE INDEX "_utility_pages_v_version_version_updated_at_idx" ON "_utility_pages_v" USING btree ("version_updated_at");
  CREATE INDEX "_utility_pages_v_version_version_created_at_idx" ON "_utility_pages_v" USING btree ("version_created_at");
  CREATE INDEX "_utility_pages_v_version_version__status_idx" ON "_utility_pages_v" USING btree ("version__status");
  CREATE INDEX "_utility_pages_v_created_at_idx" ON "_utility_pages_v" USING btree ("created_at");
  CREATE INDEX "_utility_pages_v_updated_at_idx" ON "_utility_pages_v" USING btree ("updated_at");
  CREATE INDEX "_utility_pages_v_latest_idx" ON "_utility_pages_v" USING btree ("latest");
  CREATE INDEX "projects_blocks_content_layout_header_links_order_idx" ON "projects_blocks_content_layout_header_links" USING btree ("_order");
  CREATE INDEX "projects_blocks_content_layout_header_links_parent_id_idx" ON "projects_blocks_content_layout_header_links" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_rich_text_links_order_idx" ON "projects_blocks_rich_text_links" USING btree ("_order");
  CREATE INDEX "projects_blocks_rich_text_links_parent_id_idx" ON "projects_blocks_rich_text_links" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_rich_text_order_idx" ON "projects_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "projects_blocks_rich_text_parent_id_idx" ON "projects_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_rich_text_path_idx" ON "projects_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "projects_blocks_image_order_idx" ON "projects_blocks_image" USING btree ("_order");
  CREATE INDEX "projects_blocks_image_parent_id_idx" ON "projects_blocks_image" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_image_path_idx" ON "projects_blocks_image" USING btree ("_path");
  CREATE INDEX "projects_blocks_image_image_idx" ON "projects_blocks_image" USING btree ("image_id");
  CREATE INDEX "projects_blocks_content_layout_order_idx" ON "projects_blocks_content_layout" USING btree ("_order");
  CREATE INDEX "projects_blocks_content_layout_parent_id_idx" ON "projects_blocks_content_layout" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_content_layout_path_idx" ON "projects_blocks_content_layout" USING btree ("_path");
  CREATE INDEX "projects_blocks_card_grid_header_links_order_idx" ON "projects_blocks_card_grid_header_links" USING btree ("_order");
  CREATE INDEX "projects_blocks_card_grid_header_links_parent_id_idx" ON "projects_blocks_card_grid_header_links" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_card_grid_cards_order_idx" ON "projects_blocks_card_grid_cards" USING btree ("_order");
  CREATE INDEX "projects_blocks_card_grid_cards_parent_id_idx" ON "projects_blocks_card_grid_cards" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_card_grid_cards_image_idx" ON "projects_blocks_card_grid_cards" USING btree ("image_id");
  CREATE INDEX "projects_blocks_card_grid_order_idx" ON "projects_blocks_card_grid" USING btree ("_order");
  CREATE INDEX "projects_blocks_card_grid_parent_id_idx" ON "projects_blocks_card_grid" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_card_grid_path_idx" ON "projects_blocks_card_grid" USING btree ("_path");
  CREATE INDEX "projects_blocks_collection_list_header_links_order_idx" ON "projects_blocks_collection_list_header_links" USING btree ("_order");
  CREATE INDEX "projects_blocks_collection_list_header_links_parent_id_idx" ON "projects_blocks_collection_list_header_links" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_collection_list_order_idx" ON "projects_blocks_collection_list" USING btree ("_order");
  CREATE INDEX "projects_blocks_collection_list_parent_id_idx" ON "projects_blocks_collection_list" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_collection_list_path_idx" ON "projects_blocks_collection_list" USING btree ("_path");
  CREATE INDEX "projects_blocks_collection_list_category_idx" ON "projects_blocks_collection_list" USING btree ("category_id");
  CREATE INDEX "projects_blocks_steps_header_links_order_idx" ON "projects_blocks_steps_header_links" USING btree ("_order");
  CREATE INDEX "projects_blocks_steps_header_links_parent_id_idx" ON "projects_blocks_steps_header_links" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_steps_steps_order_idx" ON "projects_blocks_steps_steps" USING btree ("_order");
  CREATE INDEX "projects_blocks_steps_steps_parent_id_idx" ON "projects_blocks_steps_steps" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_steps_order_idx" ON "projects_blocks_steps" USING btree ("_order");
  CREATE INDEX "projects_blocks_steps_parent_id_idx" ON "projects_blocks_steps" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_steps_path_idx" ON "projects_blocks_steps" USING btree ("_path");
  CREATE INDEX "projects_blocks_testimonials_header_links_order_idx" ON "projects_blocks_testimonials_header_links" USING btree ("_order");
  CREATE INDEX "projects_blocks_testimonials_header_links_parent_id_idx" ON "projects_blocks_testimonials_header_links" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_testimonials_order_idx" ON "projects_blocks_testimonials" USING btree ("_order");
  CREATE INDEX "projects_blocks_testimonials_parent_id_idx" ON "projects_blocks_testimonials" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_testimonials_path_idx" ON "projects_blocks_testimonials" USING btree ("_path");
  CREATE INDEX "projects_blocks_faq_header_links_order_idx" ON "projects_blocks_faq_header_links" USING btree ("_order");
  CREATE INDEX "projects_blocks_faq_header_links_parent_id_idx" ON "projects_blocks_faq_header_links" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_faq_order_idx" ON "projects_blocks_faq" USING btree ("_order");
  CREATE INDEX "projects_blocks_faq_parent_id_idx" ON "projects_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_faq_path_idx" ON "projects_blocks_faq" USING btree ("_path");
  CREATE INDEX "projects_blocks_call_to_action_header_links_order_idx" ON "projects_blocks_call_to_action_header_links" USING btree ("_order");
  CREATE INDEX "projects_blocks_call_to_action_header_links_parent_id_idx" ON "projects_blocks_call_to_action_header_links" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_call_to_action_order_idx" ON "projects_blocks_call_to_action" USING btree ("_order");
  CREATE INDEX "projects_blocks_call_to_action_parent_id_idx" ON "projects_blocks_call_to_action" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_call_to_action_path_idx" ON "projects_blocks_call_to_action" USING btree ("_path");
  CREATE INDEX "projects_blocks_form_header_links_order_idx" ON "projects_blocks_form_header_links" USING btree ("_order");
  CREATE INDEX "projects_blocks_form_header_links_parent_id_idx" ON "projects_blocks_form_header_links" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_form_order_idx" ON "projects_blocks_form" USING btree ("_order");
  CREATE INDEX "projects_blocks_form_parent_id_idx" ON "projects_blocks_form" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_form_path_idx" ON "projects_blocks_form" USING btree ("_path");
  CREATE INDEX "projects_blocks_form_form_idx" ON "projects_blocks_form" USING btree ("form_id");
  CREATE UNIQUE INDEX "projects_slug_idx" ON "projects" USING btree ("slug");
  CREATE INDEX "projects_hero_hero_image_idx" ON "projects" USING btree ("hero_image_id");
  CREATE INDEX "projects_meta_meta_image_idx" ON "projects" USING btree ("meta_image_id");
  CREATE INDEX "projects_updated_at_idx" ON "projects" USING btree ("updated_at");
  CREATE INDEX "projects_created_at_idx" ON "projects" USING btree ("created_at");
  CREATE INDEX "projects__status_idx" ON "projects" USING btree ("_status");
  CREATE INDEX "projects_rels_order_idx" ON "projects_rels" USING btree ("order");
  CREATE INDEX "projects_rels_parent_idx" ON "projects_rels" USING btree ("parent_id");
  CREATE INDEX "projects_rels_path_idx" ON "projects_rels" USING btree ("path");
  CREATE INDEX "projects_rels_pages_id_idx" ON "projects_rels" USING btree ("pages_id");
  CREATE INDEX "projects_rels_utility_pages_id_idx" ON "projects_rels" USING btree ("utility_pages_id");
  CREATE INDEX "projects_rels_posts_id_idx" ON "projects_rels" USING btree ("posts_id");
  CREATE INDEX "projects_rels_projects_id_idx" ON "projects_rels" USING btree ("projects_id");
  CREATE INDEX "projects_rels_documents_id_idx" ON "projects_rels" USING btree ("documents_id");
  CREATE INDEX "projects_rels_testimonials_id_idx" ON "projects_rels" USING btree ("testimonials_id");
  CREATE INDEX "projects_rels_faqs_id_idx" ON "projects_rels" USING btree ("faqs_id");
  CREATE INDEX "_projects_v_blocks_content_layout_header_links_order_idx" ON "_projects_v_blocks_content_layout_header_links" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_content_layout_header_links_parent_id_idx" ON "_projects_v_blocks_content_layout_header_links" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_rich_text_links_order_idx" ON "_projects_v_blocks_rich_text_links" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_rich_text_links_parent_id_idx" ON "_projects_v_blocks_rich_text_links" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_rich_text_order_idx" ON "_projects_v_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_rich_text_parent_id_idx" ON "_projects_v_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_rich_text_path_idx" ON "_projects_v_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "_projects_v_blocks_image_order_idx" ON "_projects_v_blocks_image" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_image_parent_id_idx" ON "_projects_v_blocks_image" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_image_path_idx" ON "_projects_v_blocks_image" USING btree ("_path");
  CREATE INDEX "_projects_v_blocks_image_image_idx" ON "_projects_v_blocks_image" USING btree ("image_id");
  CREATE INDEX "_projects_v_blocks_content_layout_order_idx" ON "_projects_v_blocks_content_layout" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_content_layout_parent_id_idx" ON "_projects_v_blocks_content_layout" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_content_layout_path_idx" ON "_projects_v_blocks_content_layout" USING btree ("_path");
  CREATE INDEX "_projects_v_blocks_card_grid_header_links_order_idx" ON "_projects_v_blocks_card_grid_header_links" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_card_grid_header_links_parent_id_idx" ON "_projects_v_blocks_card_grid_header_links" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_card_grid_cards_order_idx" ON "_projects_v_blocks_card_grid_cards" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_card_grid_cards_parent_id_idx" ON "_projects_v_blocks_card_grid_cards" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_card_grid_cards_image_idx" ON "_projects_v_blocks_card_grid_cards" USING btree ("image_id");
  CREATE INDEX "_projects_v_blocks_card_grid_order_idx" ON "_projects_v_blocks_card_grid" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_card_grid_parent_id_idx" ON "_projects_v_blocks_card_grid" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_card_grid_path_idx" ON "_projects_v_blocks_card_grid" USING btree ("_path");
  CREATE INDEX "_projects_v_blocks_collection_list_header_links_order_idx" ON "_projects_v_blocks_collection_list_header_links" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_collection_list_header_links_parent_id_idx" ON "_projects_v_blocks_collection_list_header_links" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_collection_list_order_idx" ON "_projects_v_blocks_collection_list" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_collection_list_parent_id_idx" ON "_projects_v_blocks_collection_list" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_collection_list_path_idx" ON "_projects_v_blocks_collection_list" USING btree ("_path");
  CREATE INDEX "_projects_v_blocks_collection_list_category_idx" ON "_projects_v_blocks_collection_list" USING btree ("category_id");
  CREATE INDEX "_projects_v_blocks_steps_header_links_order_idx" ON "_projects_v_blocks_steps_header_links" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_steps_header_links_parent_id_idx" ON "_projects_v_blocks_steps_header_links" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_steps_steps_order_idx" ON "_projects_v_blocks_steps_steps" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_steps_steps_parent_id_idx" ON "_projects_v_blocks_steps_steps" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_steps_order_idx" ON "_projects_v_blocks_steps" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_steps_parent_id_idx" ON "_projects_v_blocks_steps" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_steps_path_idx" ON "_projects_v_blocks_steps" USING btree ("_path");
  CREATE INDEX "_projects_v_blocks_testimonials_header_links_order_idx" ON "_projects_v_blocks_testimonials_header_links" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_testimonials_header_links_parent_id_idx" ON "_projects_v_blocks_testimonials_header_links" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_testimonials_order_idx" ON "_projects_v_blocks_testimonials" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_testimonials_parent_id_idx" ON "_projects_v_blocks_testimonials" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_testimonials_path_idx" ON "_projects_v_blocks_testimonials" USING btree ("_path");
  CREATE INDEX "_projects_v_blocks_faq_header_links_order_idx" ON "_projects_v_blocks_faq_header_links" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_faq_header_links_parent_id_idx" ON "_projects_v_blocks_faq_header_links" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_faq_order_idx" ON "_projects_v_blocks_faq" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_faq_parent_id_idx" ON "_projects_v_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_faq_path_idx" ON "_projects_v_blocks_faq" USING btree ("_path");
  CREATE INDEX "_projects_v_blocks_call_to_action_header_links_order_idx" ON "_projects_v_blocks_call_to_action_header_links" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_call_to_action_header_links_parent_id_idx" ON "_projects_v_blocks_call_to_action_header_links" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_call_to_action_order_idx" ON "_projects_v_blocks_call_to_action" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_call_to_action_parent_id_idx" ON "_projects_v_blocks_call_to_action" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_call_to_action_path_idx" ON "_projects_v_blocks_call_to_action" USING btree ("_path");
  CREATE INDEX "_projects_v_blocks_form_header_links_order_idx" ON "_projects_v_blocks_form_header_links" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_form_header_links_parent_id_idx" ON "_projects_v_blocks_form_header_links" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_form_order_idx" ON "_projects_v_blocks_form" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_form_parent_id_idx" ON "_projects_v_blocks_form" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_form_path_idx" ON "_projects_v_blocks_form" USING btree ("_path");
  CREATE INDEX "_projects_v_blocks_form_form_idx" ON "_projects_v_blocks_form" USING btree ("form_id");
  CREATE INDEX "_projects_v_parent_idx" ON "_projects_v" USING btree ("parent_id");
  CREATE INDEX "_projects_v_version_version_slug_idx" ON "_projects_v" USING btree ("version_slug");
  CREATE INDEX "_projects_v_version_hero_version_hero_image_idx" ON "_projects_v" USING btree ("version_hero_image_id");
  CREATE INDEX "_projects_v_version_meta_version_meta_image_idx" ON "_projects_v" USING btree ("version_meta_image_id");
  CREATE INDEX "_projects_v_version_version_updated_at_idx" ON "_projects_v" USING btree ("version_updated_at");
  CREATE INDEX "_projects_v_version_version_created_at_idx" ON "_projects_v" USING btree ("version_created_at");
  CREATE INDEX "_projects_v_version_version__status_idx" ON "_projects_v" USING btree ("version__status");
  CREATE INDEX "_projects_v_created_at_idx" ON "_projects_v" USING btree ("created_at");
  CREATE INDEX "_projects_v_updated_at_idx" ON "_projects_v" USING btree ("updated_at");
  CREATE INDEX "_projects_v_latest_idx" ON "_projects_v" USING btree ("latest");
  CREATE INDEX "_projects_v_rels_order_idx" ON "_projects_v_rels" USING btree ("order");
  CREATE INDEX "_projects_v_rels_parent_idx" ON "_projects_v_rels" USING btree ("parent_id");
  CREATE INDEX "_projects_v_rels_path_idx" ON "_projects_v_rels" USING btree ("path");
  CREATE INDEX "_projects_v_rels_pages_id_idx" ON "_projects_v_rels" USING btree ("pages_id");
  CREATE INDEX "_projects_v_rels_utility_pages_id_idx" ON "_projects_v_rels" USING btree ("utility_pages_id");
  CREATE INDEX "_projects_v_rels_posts_id_idx" ON "_projects_v_rels" USING btree ("posts_id");
  CREATE INDEX "_projects_v_rels_projects_id_idx" ON "_projects_v_rels" USING btree ("projects_id");
  CREATE INDEX "_projects_v_rels_documents_id_idx" ON "_projects_v_rels" USING btree ("documents_id");
  CREATE INDEX "_projects_v_rels_testimonials_id_idx" ON "_projects_v_rels" USING btree ("testimonials_id");
  CREATE INDEX "_projects_v_rels_faqs_id_idx" ON "_projects_v_rels" USING btree ("faqs_id");
  CREATE INDEX "authors_photo_idx" ON "authors" USING btree ("photo_id");
  CREATE INDEX "authors_updated_at_idx" ON "authors" USING btree ("updated_at");
  CREATE INDEX "authors_created_at_idx" ON "authors" USING btree ("created_at");
  CREATE INDEX "authors__status_idx" ON "authors" USING btree ("_status");
  CREATE INDEX "_authors_v_parent_idx" ON "_authors_v" USING btree ("parent_id");
  CREATE INDEX "_authors_v_version_version_photo_idx" ON "_authors_v" USING btree ("version_photo_id");
  CREATE INDEX "_authors_v_version_version_updated_at_idx" ON "_authors_v" USING btree ("version_updated_at");
  CREATE INDEX "_authors_v_version_version_created_at_idx" ON "_authors_v" USING btree ("version_created_at");
  CREATE INDEX "_authors_v_version_version__status_idx" ON "_authors_v" USING btree ("version__status");
  CREATE INDEX "_authors_v_created_at_idx" ON "_authors_v" USING btree ("created_at");
  CREATE INDEX "_authors_v_updated_at_idx" ON "_authors_v" USING btree ("updated_at");
  CREATE INDEX "_authors_v_latest_idx" ON "_authors_v" USING btree ("latest");
  CREATE INDEX "faqs_updated_at_idx" ON "faqs" USING btree ("updated_at");
  CREATE INDEX "faqs_created_at_idx" ON "faqs" USING btree ("created_at");
  CREATE INDEX "faqs__status_idx" ON "faqs" USING btree ("_status");
  CREATE INDEX "_faqs_v_parent_idx" ON "_faqs_v" USING btree ("parent_id");
  CREATE INDEX "_faqs_v_version_version_updated_at_idx" ON "_faqs_v" USING btree ("version_updated_at");
  CREATE INDEX "_faqs_v_version_version_created_at_idx" ON "_faqs_v" USING btree ("version_created_at");
  CREATE INDEX "_faqs_v_version_version__status_idx" ON "_faqs_v" USING btree ("version__status");
  CREATE INDEX "_faqs_v_created_at_idx" ON "_faqs_v" USING btree ("created_at");
  CREATE INDEX "_faqs_v_updated_at_idx" ON "_faqs_v" USING btree ("updated_at");
  CREATE INDEX "_faqs_v_latest_idx" ON "_faqs_v" USING btree ("latest");
  CREATE INDEX "testimonials_photo_idx" ON "testimonials" USING btree ("photo_id");
  CREATE INDEX "testimonials_updated_at_idx" ON "testimonials" USING btree ("updated_at");
  CREATE INDEX "testimonials_created_at_idx" ON "testimonials" USING btree ("created_at");
  CREATE INDEX "testimonials__status_idx" ON "testimonials" USING btree ("_status");
  CREATE INDEX "_testimonials_v_parent_idx" ON "_testimonials_v" USING btree ("parent_id");
  CREATE INDEX "_testimonials_v_version_version_photo_idx" ON "_testimonials_v" USING btree ("version_photo_id");
  CREATE INDEX "_testimonials_v_version_version_updated_at_idx" ON "_testimonials_v" USING btree ("version_updated_at");
  CREATE INDEX "_testimonials_v_version_version_created_at_idx" ON "_testimonials_v" USING btree ("version_created_at");
  CREATE INDEX "_testimonials_v_version_version__status_idx" ON "_testimonials_v" USING btree ("version__status");
  CREATE INDEX "_testimonials_v_created_at_idx" ON "_testimonials_v" USING btree ("created_at");
  CREATE INDEX "_testimonials_v_updated_at_idx" ON "_testimonials_v" USING btree ("updated_at");
  CREATE INDEX "_testimonials_v_latest_idx" ON "_testimonials_v" USING btree ("latest");
  CREATE INDEX "forms_fields_options_order_idx" ON "forms_fields_options" USING btree ("_order");
  CREATE INDEX "forms_fields_options_parent_id_idx" ON "forms_fields_options" USING btree ("_parent_id");
  CREATE INDEX "forms_fields_order_idx" ON "forms_fields" USING btree ("_order");
  CREATE INDEX "forms_fields_parent_id_idx" ON "forms_fields" USING btree ("_parent_id");
  CREATE INDEX "forms_recipients_order_idx" ON "forms_recipients" USING btree ("_order");
  CREATE INDEX "forms_recipients_parent_id_idx" ON "forms_recipients" USING btree ("_parent_id");
  CREATE INDEX "forms_updated_at_idx" ON "forms" USING btree ("updated_at");
  CREATE INDEX "forms_created_at_idx" ON "forms" USING btree ("created_at");
  CREATE INDEX "forms__status_idx" ON "forms" USING btree ("_status");
  CREATE INDEX "_forms_v_version_fields_options_order_idx" ON "_forms_v_version_fields_options" USING btree ("_order");
  CREATE INDEX "_forms_v_version_fields_options_parent_id_idx" ON "_forms_v_version_fields_options" USING btree ("_parent_id");
  CREATE INDEX "_forms_v_version_fields_order_idx" ON "_forms_v_version_fields" USING btree ("_order");
  CREATE INDEX "_forms_v_version_fields_parent_id_idx" ON "_forms_v_version_fields" USING btree ("_parent_id");
  CREATE INDEX "_forms_v_version_recipients_order_idx" ON "_forms_v_version_recipients" USING btree ("_order");
  CREATE INDEX "_forms_v_version_recipients_parent_id_idx" ON "_forms_v_version_recipients" USING btree ("_parent_id");
  CREATE INDEX "_forms_v_parent_idx" ON "_forms_v" USING btree ("parent_id");
  CREATE INDEX "_forms_v_version_version_updated_at_idx" ON "_forms_v" USING btree ("version_updated_at");
  CREATE INDEX "_forms_v_version_version_created_at_idx" ON "_forms_v" USING btree ("version_created_at");
  CREATE INDEX "_forms_v_version_version__status_idx" ON "_forms_v" USING btree ("version__status");
  CREATE INDEX "_forms_v_created_at_idx" ON "_forms_v" USING btree ("created_at");
  CREATE INDEX "_forms_v_updated_at_idx" ON "_forms_v" USING btree ("updated_at");
  CREATE INDEX "_forms_v_latest_idx" ON "_forms_v" USING btree ("latest");
  CREATE INDEX "form_submissions_answers_order_idx" ON "form_submissions_answers" USING btree ("_order");
  CREATE INDEX "form_submissions_answers_parent_id_idx" ON "form_submissions_answers" USING btree ("_parent_id");
  CREATE INDEX "form_submissions_form_idx" ON "form_submissions" USING btree ("form_id");
  CREATE INDEX "form_submissions_sender_idx" ON "form_submissions" USING btree ("sender");
  CREATE INDEX "form_submissions_updated_at_idx" ON "form_submissions" USING btree ("updated_at");
  CREATE INDEX "form_submissions_created_at_idx" ON "form_submissions" USING btree ("created_at");
  CREATE UNIQUE INDEX "redirects_from_idx" ON "redirects" USING btree ("from");
  CREATE INDEX "redirects_updated_at_idx" ON "redirects" USING btree ("updated_at");
  CREATE INDEX "redirects_created_at_idx" ON "redirects" USING btree ("created_at");
  CREATE INDEX "redirects_rels_order_idx" ON "redirects_rels" USING btree ("order");
  CREATE INDEX "redirects_rels_parent_idx" ON "redirects_rels" USING btree ("parent_id");
  CREATE INDEX "redirects_rels_path_idx" ON "redirects_rels" USING btree ("path");
  CREATE INDEX "redirects_rels_pages_id_idx" ON "redirects_rels" USING btree ("pages_id");
  CREATE INDEX "redirects_rels_utility_pages_id_idx" ON "redirects_rels" USING btree ("utility_pages_id");
  CREATE INDEX "redirects_rels_posts_id_idx" ON "redirects_rels" USING btree ("posts_id");
  CREATE INDEX "redirects_rels_projects_id_idx" ON "redirects_rels" USING btree ("projects_id");
  CREATE INDEX "redirects_rels_documents_id_idx" ON "redirects_rels" USING btree ("documents_id");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_documents_id_idx" ON "payload_locked_documents_rels" USING btree ("documents_id");
  CREATE INDEX "payload_locked_documents_rels_categories_id_idx" ON "payload_locked_documents_rels" USING btree ("categories_id");
  CREATE INDEX "payload_locked_documents_rels_posts_id_idx" ON "payload_locked_documents_rels" USING btree ("posts_id");
  CREATE INDEX "payload_locked_documents_rels_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("pages_id");
  CREATE INDEX "payload_locked_documents_rels_utility_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("utility_pages_id");
  CREATE INDEX "payload_locked_documents_rels_projects_id_idx" ON "payload_locked_documents_rels" USING btree ("projects_id");
  CREATE INDEX "payload_locked_documents_rels_authors_id_idx" ON "payload_locked_documents_rels" USING btree ("authors_id");
  CREATE INDEX "payload_locked_documents_rels_faqs_id_idx" ON "payload_locked_documents_rels" USING btree ("faqs_id");
  CREATE INDEX "payload_locked_documents_rels_testimonials_id_idx" ON "payload_locked_documents_rels" USING btree ("testimonials_id");
  CREATE INDEX "payload_locked_documents_rels_forms_id_idx" ON "payload_locked_documents_rels" USING btree ("forms_id");
  CREATE INDEX "payload_locked_documents_rels_form_submissions_id_idx" ON "payload_locked_documents_rels" USING btree ("form_submissions_id");
  CREATE INDEX "payload_locked_documents_rels_redirects_id_idx" ON "payload_locked_documents_rels" USING btree ("redirects_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "home_blocks_content_layout_header_links_order_idx" ON "home_blocks_content_layout_header_links" USING btree ("_order");
  CREATE INDEX "home_blocks_content_layout_header_links_parent_id_idx" ON "home_blocks_content_layout_header_links" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_rich_text_links_order_idx" ON "home_blocks_rich_text_links" USING btree ("_order");
  CREATE INDEX "home_blocks_rich_text_links_parent_id_idx" ON "home_blocks_rich_text_links" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_rich_text_order_idx" ON "home_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "home_blocks_rich_text_parent_id_idx" ON "home_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_rich_text_path_idx" ON "home_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "home_blocks_image_order_idx" ON "home_blocks_image" USING btree ("_order");
  CREATE INDEX "home_blocks_image_parent_id_idx" ON "home_blocks_image" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_image_path_idx" ON "home_blocks_image" USING btree ("_path");
  CREATE INDEX "home_blocks_image_image_idx" ON "home_blocks_image" USING btree ("image_id");
  CREATE INDEX "home_blocks_content_layout_order_idx" ON "home_blocks_content_layout" USING btree ("_order");
  CREATE INDEX "home_blocks_content_layout_parent_id_idx" ON "home_blocks_content_layout" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_content_layout_path_idx" ON "home_blocks_content_layout" USING btree ("_path");
  CREATE INDEX "home_blocks_card_grid_header_links_order_idx" ON "home_blocks_card_grid_header_links" USING btree ("_order");
  CREATE INDEX "home_blocks_card_grid_header_links_parent_id_idx" ON "home_blocks_card_grid_header_links" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_card_grid_cards_order_idx" ON "home_blocks_card_grid_cards" USING btree ("_order");
  CREATE INDEX "home_blocks_card_grid_cards_parent_id_idx" ON "home_blocks_card_grid_cards" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_card_grid_cards_image_idx" ON "home_blocks_card_grid_cards" USING btree ("image_id");
  CREATE INDEX "home_blocks_card_grid_order_idx" ON "home_blocks_card_grid" USING btree ("_order");
  CREATE INDEX "home_blocks_card_grid_parent_id_idx" ON "home_blocks_card_grid" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_card_grid_path_idx" ON "home_blocks_card_grid" USING btree ("_path");
  CREATE INDEX "home_blocks_collection_list_header_links_order_idx" ON "home_blocks_collection_list_header_links" USING btree ("_order");
  CREATE INDEX "home_blocks_collection_list_header_links_parent_id_idx" ON "home_blocks_collection_list_header_links" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_collection_list_order_idx" ON "home_blocks_collection_list" USING btree ("_order");
  CREATE INDEX "home_blocks_collection_list_parent_id_idx" ON "home_blocks_collection_list" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_collection_list_path_idx" ON "home_blocks_collection_list" USING btree ("_path");
  CREATE INDEX "home_blocks_collection_list_category_idx" ON "home_blocks_collection_list" USING btree ("category_id");
  CREATE INDEX "home_blocks_steps_header_links_order_idx" ON "home_blocks_steps_header_links" USING btree ("_order");
  CREATE INDEX "home_blocks_steps_header_links_parent_id_idx" ON "home_blocks_steps_header_links" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_steps_steps_order_idx" ON "home_blocks_steps_steps" USING btree ("_order");
  CREATE INDEX "home_blocks_steps_steps_parent_id_idx" ON "home_blocks_steps_steps" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_steps_order_idx" ON "home_blocks_steps" USING btree ("_order");
  CREATE INDEX "home_blocks_steps_parent_id_idx" ON "home_blocks_steps" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_steps_path_idx" ON "home_blocks_steps" USING btree ("_path");
  CREATE INDEX "home_blocks_testimonials_header_links_order_idx" ON "home_blocks_testimonials_header_links" USING btree ("_order");
  CREATE INDEX "home_blocks_testimonials_header_links_parent_id_idx" ON "home_blocks_testimonials_header_links" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_testimonials_order_idx" ON "home_blocks_testimonials" USING btree ("_order");
  CREATE INDEX "home_blocks_testimonials_parent_id_idx" ON "home_blocks_testimonials" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_testimonials_path_idx" ON "home_blocks_testimonials" USING btree ("_path");
  CREATE INDEX "home_blocks_faq_header_links_order_idx" ON "home_blocks_faq_header_links" USING btree ("_order");
  CREATE INDEX "home_blocks_faq_header_links_parent_id_idx" ON "home_blocks_faq_header_links" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_faq_order_idx" ON "home_blocks_faq" USING btree ("_order");
  CREATE INDEX "home_blocks_faq_parent_id_idx" ON "home_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_faq_path_idx" ON "home_blocks_faq" USING btree ("_path");
  CREATE INDEX "home_blocks_call_to_action_header_links_order_idx" ON "home_blocks_call_to_action_header_links" USING btree ("_order");
  CREATE INDEX "home_blocks_call_to_action_header_links_parent_id_idx" ON "home_blocks_call_to_action_header_links" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_call_to_action_order_idx" ON "home_blocks_call_to_action" USING btree ("_order");
  CREATE INDEX "home_blocks_call_to_action_parent_id_idx" ON "home_blocks_call_to_action" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_call_to_action_path_idx" ON "home_blocks_call_to_action" USING btree ("_path");
  CREATE INDEX "home_blocks_form_header_links_order_idx" ON "home_blocks_form_header_links" USING btree ("_order");
  CREATE INDEX "home_blocks_form_header_links_parent_id_idx" ON "home_blocks_form_header_links" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_form_order_idx" ON "home_blocks_form" USING btree ("_order");
  CREATE INDEX "home_blocks_form_parent_id_idx" ON "home_blocks_form" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_form_path_idx" ON "home_blocks_form" USING btree ("_path");
  CREATE INDEX "home_blocks_form_form_idx" ON "home_blocks_form" USING btree ("form_id");
  CREATE INDEX "home_hero_hero_image_idx" ON "home" USING btree ("hero_image_id");
  CREATE INDEX "home_meta_meta_image_idx" ON "home" USING btree ("meta_image_id");
  CREATE INDEX "home__status_idx" ON "home" USING btree ("_status");
  CREATE INDEX "home_rels_order_idx" ON "home_rels" USING btree ("order");
  CREATE INDEX "home_rels_parent_idx" ON "home_rels" USING btree ("parent_id");
  CREATE INDEX "home_rels_path_idx" ON "home_rels" USING btree ("path");
  CREATE INDEX "home_rels_pages_id_idx" ON "home_rels" USING btree ("pages_id");
  CREATE INDEX "home_rels_utility_pages_id_idx" ON "home_rels" USING btree ("utility_pages_id");
  CREATE INDEX "home_rels_posts_id_idx" ON "home_rels" USING btree ("posts_id");
  CREATE INDEX "home_rels_projects_id_idx" ON "home_rels" USING btree ("projects_id");
  CREATE INDEX "home_rels_documents_id_idx" ON "home_rels" USING btree ("documents_id");
  CREATE INDEX "home_rels_testimonials_id_idx" ON "home_rels" USING btree ("testimonials_id");
  CREATE INDEX "home_rels_faqs_id_idx" ON "home_rels" USING btree ("faqs_id");
  CREATE INDEX "_home_v_blocks_content_layout_header_links_order_idx" ON "_home_v_blocks_content_layout_header_links" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_content_layout_header_links_parent_id_idx" ON "_home_v_blocks_content_layout_header_links" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_rich_text_links_order_idx" ON "_home_v_blocks_rich_text_links" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_rich_text_links_parent_id_idx" ON "_home_v_blocks_rich_text_links" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_rich_text_order_idx" ON "_home_v_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_rich_text_parent_id_idx" ON "_home_v_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_rich_text_path_idx" ON "_home_v_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_image_order_idx" ON "_home_v_blocks_image" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_image_parent_id_idx" ON "_home_v_blocks_image" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_image_path_idx" ON "_home_v_blocks_image" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_image_image_idx" ON "_home_v_blocks_image" USING btree ("image_id");
  CREATE INDEX "_home_v_blocks_content_layout_order_idx" ON "_home_v_blocks_content_layout" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_content_layout_parent_id_idx" ON "_home_v_blocks_content_layout" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_content_layout_path_idx" ON "_home_v_blocks_content_layout" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_card_grid_header_links_order_idx" ON "_home_v_blocks_card_grid_header_links" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_card_grid_header_links_parent_id_idx" ON "_home_v_blocks_card_grid_header_links" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_card_grid_cards_order_idx" ON "_home_v_blocks_card_grid_cards" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_card_grid_cards_parent_id_idx" ON "_home_v_blocks_card_grid_cards" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_card_grid_cards_image_idx" ON "_home_v_blocks_card_grid_cards" USING btree ("image_id");
  CREATE INDEX "_home_v_blocks_card_grid_order_idx" ON "_home_v_blocks_card_grid" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_card_grid_parent_id_idx" ON "_home_v_blocks_card_grid" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_card_grid_path_idx" ON "_home_v_blocks_card_grid" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_collection_list_header_links_order_idx" ON "_home_v_blocks_collection_list_header_links" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_collection_list_header_links_parent_id_idx" ON "_home_v_blocks_collection_list_header_links" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_collection_list_order_idx" ON "_home_v_blocks_collection_list" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_collection_list_parent_id_idx" ON "_home_v_blocks_collection_list" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_collection_list_path_idx" ON "_home_v_blocks_collection_list" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_collection_list_category_idx" ON "_home_v_blocks_collection_list" USING btree ("category_id");
  CREATE INDEX "_home_v_blocks_steps_header_links_order_idx" ON "_home_v_blocks_steps_header_links" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_steps_header_links_parent_id_idx" ON "_home_v_blocks_steps_header_links" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_steps_steps_order_idx" ON "_home_v_blocks_steps_steps" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_steps_steps_parent_id_idx" ON "_home_v_blocks_steps_steps" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_steps_order_idx" ON "_home_v_blocks_steps" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_steps_parent_id_idx" ON "_home_v_blocks_steps" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_steps_path_idx" ON "_home_v_blocks_steps" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_testimonials_header_links_order_idx" ON "_home_v_blocks_testimonials_header_links" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_testimonials_header_links_parent_id_idx" ON "_home_v_blocks_testimonials_header_links" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_testimonials_order_idx" ON "_home_v_blocks_testimonials" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_testimonials_parent_id_idx" ON "_home_v_blocks_testimonials" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_testimonials_path_idx" ON "_home_v_blocks_testimonials" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_faq_header_links_order_idx" ON "_home_v_blocks_faq_header_links" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_faq_header_links_parent_id_idx" ON "_home_v_blocks_faq_header_links" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_faq_order_idx" ON "_home_v_blocks_faq" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_faq_parent_id_idx" ON "_home_v_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_faq_path_idx" ON "_home_v_blocks_faq" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_call_to_action_header_links_order_idx" ON "_home_v_blocks_call_to_action_header_links" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_call_to_action_header_links_parent_id_idx" ON "_home_v_blocks_call_to_action_header_links" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_call_to_action_order_idx" ON "_home_v_blocks_call_to_action" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_call_to_action_parent_id_idx" ON "_home_v_blocks_call_to_action" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_call_to_action_path_idx" ON "_home_v_blocks_call_to_action" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_form_header_links_order_idx" ON "_home_v_blocks_form_header_links" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_form_header_links_parent_id_idx" ON "_home_v_blocks_form_header_links" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_form_order_idx" ON "_home_v_blocks_form" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_form_parent_id_idx" ON "_home_v_blocks_form" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_form_path_idx" ON "_home_v_blocks_form" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_form_form_idx" ON "_home_v_blocks_form" USING btree ("form_id");
  CREATE INDEX "_home_v_version_hero_version_hero_image_idx" ON "_home_v" USING btree ("version_hero_image_id");
  CREATE INDEX "_home_v_version_meta_version_meta_image_idx" ON "_home_v" USING btree ("version_meta_image_id");
  CREATE INDEX "_home_v_version_version__status_idx" ON "_home_v" USING btree ("version__status");
  CREATE INDEX "_home_v_created_at_idx" ON "_home_v" USING btree ("created_at");
  CREATE INDEX "_home_v_updated_at_idx" ON "_home_v" USING btree ("updated_at");
  CREATE INDEX "_home_v_latest_idx" ON "_home_v" USING btree ("latest");
  CREATE INDEX "_home_v_rels_order_idx" ON "_home_v_rels" USING btree ("order");
  CREATE INDEX "_home_v_rels_parent_idx" ON "_home_v_rels" USING btree ("parent_id");
  CREATE INDEX "_home_v_rels_path_idx" ON "_home_v_rels" USING btree ("path");
  CREATE INDEX "_home_v_rels_pages_id_idx" ON "_home_v_rels" USING btree ("pages_id");
  CREATE INDEX "_home_v_rels_utility_pages_id_idx" ON "_home_v_rels" USING btree ("utility_pages_id");
  CREATE INDEX "_home_v_rels_posts_id_idx" ON "_home_v_rels" USING btree ("posts_id");
  CREATE INDEX "_home_v_rels_projects_id_idx" ON "_home_v_rels" USING btree ("projects_id");
  CREATE INDEX "_home_v_rels_documents_id_idx" ON "_home_v_rels" USING btree ("documents_id");
  CREATE INDEX "_home_v_rels_testimonials_id_idx" ON "_home_v_rels" USING btree ("testimonials_id");
  CREATE INDEX "_home_v_rels_faqs_id_idx" ON "_home_v_rels" USING btree ("faqs_id");
  CREATE INDEX "posts_page_blocks_content_layout_header_links_order_idx" ON "posts_page_blocks_content_layout_header_links" USING btree ("_order");
  CREATE INDEX "posts_page_blocks_content_layout_header_links_parent_id_idx" ON "posts_page_blocks_content_layout_header_links" USING btree ("_parent_id");
  CREATE INDEX "posts_page_blocks_rich_text_links_order_idx" ON "posts_page_blocks_rich_text_links" USING btree ("_order");
  CREATE INDEX "posts_page_blocks_rich_text_links_parent_id_idx" ON "posts_page_blocks_rich_text_links" USING btree ("_parent_id");
  CREATE INDEX "posts_page_blocks_rich_text_order_idx" ON "posts_page_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "posts_page_blocks_rich_text_parent_id_idx" ON "posts_page_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "posts_page_blocks_rich_text_path_idx" ON "posts_page_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "posts_page_blocks_image_order_idx" ON "posts_page_blocks_image" USING btree ("_order");
  CREATE INDEX "posts_page_blocks_image_parent_id_idx" ON "posts_page_blocks_image" USING btree ("_parent_id");
  CREATE INDEX "posts_page_blocks_image_path_idx" ON "posts_page_blocks_image" USING btree ("_path");
  CREATE INDEX "posts_page_blocks_image_image_idx" ON "posts_page_blocks_image" USING btree ("image_id");
  CREATE INDEX "posts_page_blocks_content_layout_order_idx" ON "posts_page_blocks_content_layout" USING btree ("_order");
  CREATE INDEX "posts_page_blocks_content_layout_parent_id_idx" ON "posts_page_blocks_content_layout" USING btree ("_parent_id");
  CREATE INDEX "posts_page_blocks_content_layout_path_idx" ON "posts_page_blocks_content_layout" USING btree ("_path");
  CREATE INDEX "posts_page_blocks_card_grid_header_links_order_idx" ON "posts_page_blocks_card_grid_header_links" USING btree ("_order");
  CREATE INDEX "posts_page_blocks_card_grid_header_links_parent_id_idx" ON "posts_page_blocks_card_grid_header_links" USING btree ("_parent_id");
  CREATE INDEX "posts_page_blocks_card_grid_cards_order_idx" ON "posts_page_blocks_card_grid_cards" USING btree ("_order");
  CREATE INDEX "posts_page_blocks_card_grid_cards_parent_id_idx" ON "posts_page_blocks_card_grid_cards" USING btree ("_parent_id");
  CREATE INDEX "posts_page_blocks_card_grid_cards_image_idx" ON "posts_page_blocks_card_grid_cards" USING btree ("image_id");
  CREATE INDEX "posts_page_blocks_card_grid_order_idx" ON "posts_page_blocks_card_grid" USING btree ("_order");
  CREATE INDEX "posts_page_blocks_card_grid_parent_id_idx" ON "posts_page_blocks_card_grid" USING btree ("_parent_id");
  CREATE INDEX "posts_page_blocks_card_grid_path_idx" ON "posts_page_blocks_card_grid" USING btree ("_path");
  CREATE INDEX "posts_page_blocks_collection_list_header_links_order_idx" ON "posts_page_blocks_collection_list_header_links" USING btree ("_order");
  CREATE INDEX "posts_page_blocks_collection_list_header_links_parent_id_idx" ON "posts_page_blocks_collection_list_header_links" USING btree ("_parent_id");
  CREATE INDEX "posts_page_blocks_collection_list_order_idx" ON "posts_page_blocks_collection_list" USING btree ("_order");
  CREATE INDEX "posts_page_blocks_collection_list_parent_id_idx" ON "posts_page_blocks_collection_list" USING btree ("_parent_id");
  CREATE INDEX "posts_page_blocks_collection_list_path_idx" ON "posts_page_blocks_collection_list" USING btree ("_path");
  CREATE INDEX "posts_page_blocks_collection_list_category_idx" ON "posts_page_blocks_collection_list" USING btree ("category_id");
  CREATE INDEX "posts_page_blocks_steps_header_links_order_idx" ON "posts_page_blocks_steps_header_links" USING btree ("_order");
  CREATE INDEX "posts_page_blocks_steps_header_links_parent_id_idx" ON "posts_page_blocks_steps_header_links" USING btree ("_parent_id");
  CREATE INDEX "posts_page_blocks_steps_steps_order_idx" ON "posts_page_blocks_steps_steps" USING btree ("_order");
  CREATE INDEX "posts_page_blocks_steps_steps_parent_id_idx" ON "posts_page_blocks_steps_steps" USING btree ("_parent_id");
  CREATE INDEX "posts_page_blocks_steps_order_idx" ON "posts_page_blocks_steps" USING btree ("_order");
  CREATE INDEX "posts_page_blocks_steps_parent_id_idx" ON "posts_page_blocks_steps" USING btree ("_parent_id");
  CREATE INDEX "posts_page_blocks_steps_path_idx" ON "posts_page_blocks_steps" USING btree ("_path");
  CREATE INDEX "posts_page_blocks_testimonials_header_links_order_idx" ON "posts_page_blocks_testimonials_header_links" USING btree ("_order");
  CREATE INDEX "posts_page_blocks_testimonials_header_links_parent_id_idx" ON "posts_page_blocks_testimonials_header_links" USING btree ("_parent_id");
  CREATE INDEX "posts_page_blocks_testimonials_order_idx" ON "posts_page_blocks_testimonials" USING btree ("_order");
  CREATE INDEX "posts_page_blocks_testimonials_parent_id_idx" ON "posts_page_blocks_testimonials" USING btree ("_parent_id");
  CREATE INDEX "posts_page_blocks_testimonials_path_idx" ON "posts_page_blocks_testimonials" USING btree ("_path");
  CREATE INDEX "posts_page_blocks_faq_header_links_order_idx" ON "posts_page_blocks_faq_header_links" USING btree ("_order");
  CREATE INDEX "posts_page_blocks_faq_header_links_parent_id_idx" ON "posts_page_blocks_faq_header_links" USING btree ("_parent_id");
  CREATE INDEX "posts_page_blocks_faq_order_idx" ON "posts_page_blocks_faq" USING btree ("_order");
  CREATE INDEX "posts_page_blocks_faq_parent_id_idx" ON "posts_page_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "posts_page_blocks_faq_path_idx" ON "posts_page_blocks_faq" USING btree ("_path");
  CREATE INDEX "posts_page_blocks_call_to_action_header_links_order_idx" ON "posts_page_blocks_call_to_action_header_links" USING btree ("_order");
  CREATE INDEX "posts_page_blocks_call_to_action_header_links_parent_id_idx" ON "posts_page_blocks_call_to_action_header_links" USING btree ("_parent_id");
  CREATE INDEX "posts_page_blocks_call_to_action_order_idx" ON "posts_page_blocks_call_to_action" USING btree ("_order");
  CREATE INDEX "posts_page_blocks_call_to_action_parent_id_idx" ON "posts_page_blocks_call_to_action" USING btree ("_parent_id");
  CREATE INDEX "posts_page_blocks_call_to_action_path_idx" ON "posts_page_blocks_call_to_action" USING btree ("_path");
  CREATE INDEX "posts_page_blocks_form_header_links_order_idx" ON "posts_page_blocks_form_header_links" USING btree ("_order");
  CREATE INDEX "posts_page_blocks_form_header_links_parent_id_idx" ON "posts_page_blocks_form_header_links" USING btree ("_parent_id");
  CREATE INDEX "posts_page_blocks_form_order_idx" ON "posts_page_blocks_form" USING btree ("_order");
  CREATE INDEX "posts_page_blocks_form_parent_id_idx" ON "posts_page_blocks_form" USING btree ("_parent_id");
  CREATE INDEX "posts_page_blocks_form_path_idx" ON "posts_page_blocks_form" USING btree ("_path");
  CREATE INDEX "posts_page_blocks_form_form_idx" ON "posts_page_blocks_form" USING btree ("form_id");
  CREATE INDEX "posts_page_hero_hero_image_idx" ON "posts_page" USING btree ("hero_image_id");
  CREATE INDEX "posts_page_meta_meta_image_idx" ON "posts_page" USING btree ("meta_image_id");
  CREATE INDEX "posts_page__status_idx" ON "posts_page" USING btree ("_status");
  CREATE INDEX "posts_page_rels_order_idx" ON "posts_page_rels" USING btree ("order");
  CREATE INDEX "posts_page_rels_parent_idx" ON "posts_page_rels" USING btree ("parent_id");
  CREATE INDEX "posts_page_rels_path_idx" ON "posts_page_rels" USING btree ("path");
  CREATE INDEX "posts_page_rels_pages_id_idx" ON "posts_page_rels" USING btree ("pages_id");
  CREATE INDEX "posts_page_rels_utility_pages_id_idx" ON "posts_page_rels" USING btree ("utility_pages_id");
  CREATE INDEX "posts_page_rels_posts_id_idx" ON "posts_page_rels" USING btree ("posts_id");
  CREATE INDEX "posts_page_rels_projects_id_idx" ON "posts_page_rels" USING btree ("projects_id");
  CREATE INDEX "posts_page_rels_documents_id_idx" ON "posts_page_rels" USING btree ("documents_id");
  CREATE INDEX "posts_page_rels_testimonials_id_idx" ON "posts_page_rels" USING btree ("testimonials_id");
  CREATE INDEX "posts_page_rels_faqs_id_idx" ON "posts_page_rels" USING btree ("faqs_id");
  CREATE INDEX "_posts_page_v_blocks_content_layout_header_links_order_idx" ON "_posts_page_v_blocks_content_layout_header_links" USING btree ("_order");
  CREATE INDEX "_posts_page_v_blocks_content_layout_header_links_parent_id_idx" ON "_posts_page_v_blocks_content_layout_header_links" USING btree ("_parent_id");
  CREATE INDEX "_posts_page_v_blocks_rich_text_links_order_idx" ON "_posts_page_v_blocks_rich_text_links" USING btree ("_order");
  CREATE INDEX "_posts_page_v_blocks_rich_text_links_parent_id_idx" ON "_posts_page_v_blocks_rich_text_links" USING btree ("_parent_id");
  CREATE INDEX "_posts_page_v_blocks_rich_text_order_idx" ON "_posts_page_v_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "_posts_page_v_blocks_rich_text_parent_id_idx" ON "_posts_page_v_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "_posts_page_v_blocks_rich_text_path_idx" ON "_posts_page_v_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "_posts_page_v_blocks_image_order_idx" ON "_posts_page_v_blocks_image" USING btree ("_order");
  CREATE INDEX "_posts_page_v_blocks_image_parent_id_idx" ON "_posts_page_v_blocks_image" USING btree ("_parent_id");
  CREATE INDEX "_posts_page_v_blocks_image_path_idx" ON "_posts_page_v_blocks_image" USING btree ("_path");
  CREATE INDEX "_posts_page_v_blocks_image_image_idx" ON "_posts_page_v_blocks_image" USING btree ("image_id");
  CREATE INDEX "_posts_page_v_blocks_content_layout_order_idx" ON "_posts_page_v_blocks_content_layout" USING btree ("_order");
  CREATE INDEX "_posts_page_v_blocks_content_layout_parent_id_idx" ON "_posts_page_v_blocks_content_layout" USING btree ("_parent_id");
  CREATE INDEX "_posts_page_v_blocks_content_layout_path_idx" ON "_posts_page_v_blocks_content_layout" USING btree ("_path");
  CREATE INDEX "_posts_page_v_blocks_card_grid_header_links_order_idx" ON "_posts_page_v_blocks_card_grid_header_links" USING btree ("_order");
  CREATE INDEX "_posts_page_v_blocks_card_grid_header_links_parent_id_idx" ON "_posts_page_v_blocks_card_grid_header_links" USING btree ("_parent_id");
  CREATE INDEX "_posts_page_v_blocks_card_grid_cards_order_idx" ON "_posts_page_v_blocks_card_grid_cards" USING btree ("_order");
  CREATE INDEX "_posts_page_v_blocks_card_grid_cards_parent_id_idx" ON "_posts_page_v_blocks_card_grid_cards" USING btree ("_parent_id");
  CREATE INDEX "_posts_page_v_blocks_card_grid_cards_image_idx" ON "_posts_page_v_blocks_card_grid_cards" USING btree ("image_id");
  CREATE INDEX "_posts_page_v_blocks_card_grid_order_idx" ON "_posts_page_v_blocks_card_grid" USING btree ("_order");
  CREATE INDEX "_posts_page_v_blocks_card_grid_parent_id_idx" ON "_posts_page_v_blocks_card_grid" USING btree ("_parent_id");
  CREATE INDEX "_posts_page_v_blocks_card_grid_path_idx" ON "_posts_page_v_blocks_card_grid" USING btree ("_path");
  CREATE INDEX "_posts_page_v_blocks_collection_list_header_links_order_idx" ON "_posts_page_v_blocks_collection_list_header_links" USING btree ("_order");
  CREATE INDEX "_posts_page_v_blocks_collection_list_header_links_parent_id_idx" ON "_posts_page_v_blocks_collection_list_header_links" USING btree ("_parent_id");
  CREATE INDEX "_posts_page_v_blocks_collection_list_order_idx" ON "_posts_page_v_blocks_collection_list" USING btree ("_order");
  CREATE INDEX "_posts_page_v_blocks_collection_list_parent_id_idx" ON "_posts_page_v_blocks_collection_list" USING btree ("_parent_id");
  CREATE INDEX "_posts_page_v_blocks_collection_list_path_idx" ON "_posts_page_v_blocks_collection_list" USING btree ("_path");
  CREATE INDEX "_posts_page_v_blocks_collection_list_category_idx" ON "_posts_page_v_blocks_collection_list" USING btree ("category_id");
  CREATE INDEX "_posts_page_v_blocks_steps_header_links_order_idx" ON "_posts_page_v_blocks_steps_header_links" USING btree ("_order");
  CREATE INDEX "_posts_page_v_blocks_steps_header_links_parent_id_idx" ON "_posts_page_v_blocks_steps_header_links" USING btree ("_parent_id");
  CREATE INDEX "_posts_page_v_blocks_steps_steps_order_idx" ON "_posts_page_v_blocks_steps_steps" USING btree ("_order");
  CREATE INDEX "_posts_page_v_blocks_steps_steps_parent_id_idx" ON "_posts_page_v_blocks_steps_steps" USING btree ("_parent_id");
  CREATE INDEX "_posts_page_v_blocks_steps_order_idx" ON "_posts_page_v_blocks_steps" USING btree ("_order");
  CREATE INDEX "_posts_page_v_blocks_steps_parent_id_idx" ON "_posts_page_v_blocks_steps" USING btree ("_parent_id");
  CREATE INDEX "_posts_page_v_blocks_steps_path_idx" ON "_posts_page_v_blocks_steps" USING btree ("_path");
  CREATE INDEX "_posts_page_v_blocks_testimonials_header_links_order_idx" ON "_posts_page_v_blocks_testimonials_header_links" USING btree ("_order");
  CREATE INDEX "_posts_page_v_blocks_testimonials_header_links_parent_id_idx" ON "_posts_page_v_blocks_testimonials_header_links" USING btree ("_parent_id");
  CREATE INDEX "_posts_page_v_blocks_testimonials_order_idx" ON "_posts_page_v_blocks_testimonials" USING btree ("_order");
  CREATE INDEX "_posts_page_v_blocks_testimonials_parent_id_idx" ON "_posts_page_v_blocks_testimonials" USING btree ("_parent_id");
  CREATE INDEX "_posts_page_v_blocks_testimonials_path_idx" ON "_posts_page_v_blocks_testimonials" USING btree ("_path");
  CREATE INDEX "_posts_page_v_blocks_faq_header_links_order_idx" ON "_posts_page_v_blocks_faq_header_links" USING btree ("_order");
  CREATE INDEX "_posts_page_v_blocks_faq_header_links_parent_id_idx" ON "_posts_page_v_blocks_faq_header_links" USING btree ("_parent_id");
  CREATE INDEX "_posts_page_v_blocks_faq_order_idx" ON "_posts_page_v_blocks_faq" USING btree ("_order");
  CREATE INDEX "_posts_page_v_blocks_faq_parent_id_idx" ON "_posts_page_v_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "_posts_page_v_blocks_faq_path_idx" ON "_posts_page_v_blocks_faq" USING btree ("_path");
  CREATE INDEX "_posts_page_v_blocks_call_to_action_header_links_order_idx" ON "_posts_page_v_blocks_call_to_action_header_links" USING btree ("_order");
  CREATE INDEX "_posts_page_v_blocks_call_to_action_header_links_parent_id_idx" ON "_posts_page_v_blocks_call_to_action_header_links" USING btree ("_parent_id");
  CREATE INDEX "_posts_page_v_blocks_call_to_action_order_idx" ON "_posts_page_v_blocks_call_to_action" USING btree ("_order");
  CREATE INDEX "_posts_page_v_blocks_call_to_action_parent_id_idx" ON "_posts_page_v_blocks_call_to_action" USING btree ("_parent_id");
  CREATE INDEX "_posts_page_v_blocks_call_to_action_path_idx" ON "_posts_page_v_blocks_call_to_action" USING btree ("_path");
  CREATE INDEX "_posts_page_v_blocks_form_header_links_order_idx" ON "_posts_page_v_blocks_form_header_links" USING btree ("_order");
  CREATE INDEX "_posts_page_v_blocks_form_header_links_parent_id_idx" ON "_posts_page_v_blocks_form_header_links" USING btree ("_parent_id");
  CREATE INDEX "_posts_page_v_blocks_form_order_idx" ON "_posts_page_v_blocks_form" USING btree ("_order");
  CREATE INDEX "_posts_page_v_blocks_form_parent_id_idx" ON "_posts_page_v_blocks_form" USING btree ("_parent_id");
  CREATE INDEX "_posts_page_v_blocks_form_path_idx" ON "_posts_page_v_blocks_form" USING btree ("_path");
  CREATE INDEX "_posts_page_v_blocks_form_form_idx" ON "_posts_page_v_blocks_form" USING btree ("form_id");
  CREATE INDEX "_posts_page_v_version_hero_version_hero_image_idx" ON "_posts_page_v" USING btree ("version_hero_image_id");
  CREATE INDEX "_posts_page_v_version_meta_version_meta_image_idx" ON "_posts_page_v" USING btree ("version_meta_image_id");
  CREATE INDEX "_posts_page_v_version_version__status_idx" ON "_posts_page_v" USING btree ("version__status");
  CREATE INDEX "_posts_page_v_created_at_idx" ON "_posts_page_v" USING btree ("created_at");
  CREATE INDEX "_posts_page_v_updated_at_idx" ON "_posts_page_v" USING btree ("updated_at");
  CREATE INDEX "_posts_page_v_latest_idx" ON "_posts_page_v" USING btree ("latest");
  CREATE INDEX "_posts_page_v_rels_order_idx" ON "_posts_page_v_rels" USING btree ("order");
  CREATE INDEX "_posts_page_v_rels_parent_idx" ON "_posts_page_v_rels" USING btree ("parent_id");
  CREATE INDEX "_posts_page_v_rels_path_idx" ON "_posts_page_v_rels" USING btree ("path");
  CREATE INDEX "_posts_page_v_rels_pages_id_idx" ON "_posts_page_v_rels" USING btree ("pages_id");
  CREATE INDEX "_posts_page_v_rels_utility_pages_id_idx" ON "_posts_page_v_rels" USING btree ("utility_pages_id");
  CREATE INDEX "_posts_page_v_rels_posts_id_idx" ON "_posts_page_v_rels" USING btree ("posts_id");
  CREATE INDEX "_posts_page_v_rels_projects_id_idx" ON "_posts_page_v_rels" USING btree ("projects_id");
  CREATE INDEX "_posts_page_v_rels_documents_id_idx" ON "_posts_page_v_rels" USING btree ("documents_id");
  CREATE INDEX "_posts_page_v_rels_testimonials_id_idx" ON "_posts_page_v_rels" USING btree ("testimonials_id");
  CREATE INDEX "_posts_page_v_rels_faqs_id_idx" ON "_posts_page_v_rels" USING btree ("faqs_id");
  CREATE INDEX "projects_page_blocks_content_layout_header_links_order_idx" ON "projects_page_blocks_content_layout_header_links" USING btree ("_order");
  CREATE INDEX "projects_page_blocks_content_layout_header_links_parent_id_idx" ON "projects_page_blocks_content_layout_header_links" USING btree ("_parent_id");
  CREATE INDEX "projects_page_blocks_rich_text_links_order_idx" ON "projects_page_blocks_rich_text_links" USING btree ("_order");
  CREATE INDEX "projects_page_blocks_rich_text_links_parent_id_idx" ON "projects_page_blocks_rich_text_links" USING btree ("_parent_id");
  CREATE INDEX "projects_page_blocks_rich_text_order_idx" ON "projects_page_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "projects_page_blocks_rich_text_parent_id_idx" ON "projects_page_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "projects_page_blocks_rich_text_path_idx" ON "projects_page_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "projects_page_blocks_image_order_idx" ON "projects_page_blocks_image" USING btree ("_order");
  CREATE INDEX "projects_page_blocks_image_parent_id_idx" ON "projects_page_blocks_image" USING btree ("_parent_id");
  CREATE INDEX "projects_page_blocks_image_path_idx" ON "projects_page_blocks_image" USING btree ("_path");
  CREATE INDEX "projects_page_blocks_image_image_idx" ON "projects_page_blocks_image" USING btree ("image_id");
  CREATE INDEX "projects_page_blocks_content_layout_order_idx" ON "projects_page_blocks_content_layout" USING btree ("_order");
  CREATE INDEX "projects_page_blocks_content_layout_parent_id_idx" ON "projects_page_blocks_content_layout" USING btree ("_parent_id");
  CREATE INDEX "projects_page_blocks_content_layout_path_idx" ON "projects_page_blocks_content_layout" USING btree ("_path");
  CREATE INDEX "projects_page_blocks_card_grid_header_links_order_idx" ON "projects_page_blocks_card_grid_header_links" USING btree ("_order");
  CREATE INDEX "projects_page_blocks_card_grid_header_links_parent_id_idx" ON "projects_page_blocks_card_grid_header_links" USING btree ("_parent_id");
  CREATE INDEX "projects_page_blocks_card_grid_cards_order_idx" ON "projects_page_blocks_card_grid_cards" USING btree ("_order");
  CREATE INDEX "projects_page_blocks_card_grid_cards_parent_id_idx" ON "projects_page_blocks_card_grid_cards" USING btree ("_parent_id");
  CREATE INDEX "projects_page_blocks_card_grid_cards_image_idx" ON "projects_page_blocks_card_grid_cards" USING btree ("image_id");
  CREATE INDEX "projects_page_blocks_card_grid_order_idx" ON "projects_page_blocks_card_grid" USING btree ("_order");
  CREATE INDEX "projects_page_blocks_card_grid_parent_id_idx" ON "projects_page_blocks_card_grid" USING btree ("_parent_id");
  CREATE INDEX "projects_page_blocks_card_grid_path_idx" ON "projects_page_blocks_card_grid" USING btree ("_path");
  CREATE INDEX "projects_page_blocks_collection_list_header_links_order_idx" ON "projects_page_blocks_collection_list_header_links" USING btree ("_order");
  CREATE INDEX "projects_page_blocks_collection_list_header_links_parent_id_idx" ON "projects_page_blocks_collection_list_header_links" USING btree ("_parent_id");
  CREATE INDEX "projects_page_blocks_collection_list_order_idx" ON "projects_page_blocks_collection_list" USING btree ("_order");
  CREATE INDEX "projects_page_blocks_collection_list_parent_id_idx" ON "projects_page_blocks_collection_list" USING btree ("_parent_id");
  CREATE INDEX "projects_page_blocks_collection_list_path_idx" ON "projects_page_blocks_collection_list" USING btree ("_path");
  CREATE INDEX "projects_page_blocks_collection_list_category_idx" ON "projects_page_blocks_collection_list" USING btree ("category_id");
  CREATE INDEX "projects_page_blocks_steps_header_links_order_idx" ON "projects_page_blocks_steps_header_links" USING btree ("_order");
  CREATE INDEX "projects_page_blocks_steps_header_links_parent_id_idx" ON "projects_page_blocks_steps_header_links" USING btree ("_parent_id");
  CREATE INDEX "projects_page_blocks_steps_steps_order_idx" ON "projects_page_blocks_steps_steps" USING btree ("_order");
  CREATE INDEX "projects_page_blocks_steps_steps_parent_id_idx" ON "projects_page_blocks_steps_steps" USING btree ("_parent_id");
  CREATE INDEX "projects_page_blocks_steps_order_idx" ON "projects_page_blocks_steps" USING btree ("_order");
  CREATE INDEX "projects_page_blocks_steps_parent_id_idx" ON "projects_page_blocks_steps" USING btree ("_parent_id");
  CREATE INDEX "projects_page_blocks_steps_path_idx" ON "projects_page_blocks_steps" USING btree ("_path");
  CREATE INDEX "projects_page_blocks_testimonials_header_links_order_idx" ON "projects_page_blocks_testimonials_header_links" USING btree ("_order");
  CREATE INDEX "projects_page_blocks_testimonials_header_links_parent_id_idx" ON "projects_page_blocks_testimonials_header_links" USING btree ("_parent_id");
  CREATE INDEX "projects_page_blocks_testimonials_order_idx" ON "projects_page_blocks_testimonials" USING btree ("_order");
  CREATE INDEX "projects_page_blocks_testimonials_parent_id_idx" ON "projects_page_blocks_testimonials" USING btree ("_parent_id");
  CREATE INDEX "projects_page_blocks_testimonials_path_idx" ON "projects_page_blocks_testimonials" USING btree ("_path");
  CREATE INDEX "projects_page_blocks_faq_header_links_order_idx" ON "projects_page_blocks_faq_header_links" USING btree ("_order");
  CREATE INDEX "projects_page_blocks_faq_header_links_parent_id_idx" ON "projects_page_blocks_faq_header_links" USING btree ("_parent_id");
  CREATE INDEX "projects_page_blocks_faq_order_idx" ON "projects_page_blocks_faq" USING btree ("_order");
  CREATE INDEX "projects_page_blocks_faq_parent_id_idx" ON "projects_page_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "projects_page_blocks_faq_path_idx" ON "projects_page_blocks_faq" USING btree ("_path");
  CREATE INDEX "projects_page_blocks_call_to_action_header_links_order_idx" ON "projects_page_blocks_call_to_action_header_links" USING btree ("_order");
  CREATE INDEX "projects_page_blocks_call_to_action_header_links_parent_id_idx" ON "projects_page_blocks_call_to_action_header_links" USING btree ("_parent_id");
  CREATE INDEX "projects_page_blocks_call_to_action_order_idx" ON "projects_page_blocks_call_to_action" USING btree ("_order");
  CREATE INDEX "projects_page_blocks_call_to_action_parent_id_idx" ON "projects_page_blocks_call_to_action" USING btree ("_parent_id");
  CREATE INDEX "projects_page_blocks_call_to_action_path_idx" ON "projects_page_blocks_call_to_action" USING btree ("_path");
  CREATE INDEX "projects_page_blocks_form_header_links_order_idx" ON "projects_page_blocks_form_header_links" USING btree ("_order");
  CREATE INDEX "projects_page_blocks_form_header_links_parent_id_idx" ON "projects_page_blocks_form_header_links" USING btree ("_parent_id");
  CREATE INDEX "projects_page_blocks_form_order_idx" ON "projects_page_blocks_form" USING btree ("_order");
  CREATE INDEX "projects_page_blocks_form_parent_id_idx" ON "projects_page_blocks_form" USING btree ("_parent_id");
  CREATE INDEX "projects_page_blocks_form_path_idx" ON "projects_page_blocks_form" USING btree ("_path");
  CREATE INDEX "projects_page_blocks_form_form_idx" ON "projects_page_blocks_form" USING btree ("form_id");
  CREATE INDEX "projects_page_hero_hero_image_idx" ON "projects_page" USING btree ("hero_image_id");
  CREATE INDEX "projects_page_meta_meta_image_idx" ON "projects_page" USING btree ("meta_image_id");
  CREATE INDEX "projects_page__status_idx" ON "projects_page" USING btree ("_status");
  CREATE INDEX "projects_page_rels_order_idx" ON "projects_page_rels" USING btree ("order");
  CREATE INDEX "projects_page_rels_parent_idx" ON "projects_page_rels" USING btree ("parent_id");
  CREATE INDEX "projects_page_rels_path_idx" ON "projects_page_rels" USING btree ("path");
  CREATE INDEX "projects_page_rels_pages_id_idx" ON "projects_page_rels" USING btree ("pages_id");
  CREATE INDEX "projects_page_rels_utility_pages_id_idx" ON "projects_page_rels" USING btree ("utility_pages_id");
  CREATE INDEX "projects_page_rels_posts_id_idx" ON "projects_page_rels" USING btree ("posts_id");
  CREATE INDEX "projects_page_rels_projects_id_idx" ON "projects_page_rels" USING btree ("projects_id");
  CREATE INDEX "projects_page_rels_documents_id_idx" ON "projects_page_rels" USING btree ("documents_id");
  CREATE INDEX "projects_page_rels_testimonials_id_idx" ON "projects_page_rels" USING btree ("testimonials_id");
  CREATE INDEX "projects_page_rels_faqs_id_idx" ON "projects_page_rels" USING btree ("faqs_id");
  CREATE INDEX "_projects_page_v_blocks_content_layout_header_links_order_idx" ON "_projects_page_v_blocks_content_layout_header_links" USING btree ("_order");
  CREATE INDEX "_projects_page_v_blocks_content_layout_header_link_13334b48_idx" ON "_projects_page_v_blocks_content_layout_header_links" USING btree ("_parent_id");
  CREATE INDEX "_projects_page_v_blocks_rich_text_links_order_idx" ON "_projects_page_v_blocks_rich_text_links" USING btree ("_order");
  CREATE INDEX "_projects_page_v_blocks_rich_text_links_parent_id_idx" ON "_projects_page_v_blocks_rich_text_links" USING btree ("_parent_id");
  CREATE INDEX "_projects_page_v_blocks_rich_text_order_idx" ON "_projects_page_v_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "_projects_page_v_blocks_rich_text_parent_id_idx" ON "_projects_page_v_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "_projects_page_v_blocks_rich_text_path_idx" ON "_projects_page_v_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "_projects_page_v_blocks_image_order_idx" ON "_projects_page_v_blocks_image" USING btree ("_order");
  CREATE INDEX "_projects_page_v_blocks_image_parent_id_idx" ON "_projects_page_v_blocks_image" USING btree ("_parent_id");
  CREATE INDEX "_projects_page_v_blocks_image_path_idx" ON "_projects_page_v_blocks_image" USING btree ("_path");
  CREATE INDEX "_projects_page_v_blocks_image_image_idx" ON "_projects_page_v_blocks_image" USING btree ("image_id");
  CREATE INDEX "_projects_page_v_blocks_content_layout_order_idx" ON "_projects_page_v_blocks_content_layout" USING btree ("_order");
  CREATE INDEX "_projects_page_v_blocks_content_layout_parent_id_idx" ON "_projects_page_v_blocks_content_layout" USING btree ("_parent_id");
  CREATE INDEX "_projects_page_v_blocks_content_layout_path_idx" ON "_projects_page_v_blocks_content_layout" USING btree ("_path");
  CREATE INDEX "_projects_page_v_blocks_card_grid_header_links_order_idx" ON "_projects_page_v_blocks_card_grid_header_links" USING btree ("_order");
  CREATE INDEX "_projects_page_v_blocks_card_grid_header_links_parent_id_idx" ON "_projects_page_v_blocks_card_grid_header_links" USING btree ("_parent_id");
  CREATE INDEX "_projects_page_v_blocks_card_grid_cards_order_idx" ON "_projects_page_v_blocks_card_grid_cards" USING btree ("_order");
  CREATE INDEX "_projects_page_v_blocks_card_grid_cards_parent_id_idx" ON "_projects_page_v_blocks_card_grid_cards" USING btree ("_parent_id");
  CREATE INDEX "_projects_page_v_blocks_card_grid_cards_image_idx" ON "_projects_page_v_blocks_card_grid_cards" USING btree ("image_id");
  CREATE INDEX "_projects_page_v_blocks_card_grid_order_idx" ON "_projects_page_v_blocks_card_grid" USING btree ("_order");
  CREATE INDEX "_projects_page_v_blocks_card_grid_parent_id_idx" ON "_projects_page_v_blocks_card_grid" USING btree ("_parent_id");
  CREATE INDEX "_projects_page_v_blocks_card_grid_path_idx" ON "_projects_page_v_blocks_card_grid" USING btree ("_path");
  CREATE INDEX "_projects_page_v_blocks_collection_list_header_links_order_idx" ON "_projects_page_v_blocks_collection_list_header_links" USING btree ("_order");
  CREATE INDEX "_projects_page_v_blocks_collection_list_header_lin_d71e8f15_idx" ON "_projects_page_v_blocks_collection_list_header_links" USING btree ("_parent_id");
  CREATE INDEX "_projects_page_v_blocks_collection_list_order_idx" ON "_projects_page_v_blocks_collection_list" USING btree ("_order");
  CREATE INDEX "_projects_page_v_blocks_collection_list_parent_id_idx" ON "_projects_page_v_blocks_collection_list" USING btree ("_parent_id");
  CREATE INDEX "_projects_page_v_blocks_collection_list_path_idx" ON "_projects_page_v_blocks_collection_list" USING btree ("_path");
  CREATE INDEX "_projects_page_v_blocks_collection_list_category_idx" ON "_projects_page_v_blocks_collection_list" USING btree ("category_id");
  CREATE INDEX "_projects_page_v_blocks_steps_header_links_order_idx" ON "_projects_page_v_blocks_steps_header_links" USING btree ("_order");
  CREATE INDEX "_projects_page_v_blocks_steps_header_links_parent_id_idx" ON "_projects_page_v_blocks_steps_header_links" USING btree ("_parent_id");
  CREATE INDEX "_projects_page_v_blocks_steps_steps_order_idx" ON "_projects_page_v_blocks_steps_steps" USING btree ("_order");
  CREATE INDEX "_projects_page_v_blocks_steps_steps_parent_id_idx" ON "_projects_page_v_blocks_steps_steps" USING btree ("_parent_id");
  CREATE INDEX "_projects_page_v_blocks_steps_order_idx" ON "_projects_page_v_blocks_steps" USING btree ("_order");
  CREATE INDEX "_projects_page_v_blocks_steps_parent_id_idx" ON "_projects_page_v_blocks_steps" USING btree ("_parent_id");
  CREATE INDEX "_projects_page_v_blocks_steps_path_idx" ON "_projects_page_v_blocks_steps" USING btree ("_path");
  CREATE INDEX "_projects_page_v_blocks_testimonials_header_links_order_idx" ON "_projects_page_v_blocks_testimonials_header_links" USING btree ("_order");
  CREATE INDEX "_projects_page_v_blocks_testimonials_header_links_parent_id_idx" ON "_projects_page_v_blocks_testimonials_header_links" USING btree ("_parent_id");
  CREATE INDEX "_projects_page_v_blocks_testimonials_order_idx" ON "_projects_page_v_blocks_testimonials" USING btree ("_order");
  CREATE INDEX "_projects_page_v_blocks_testimonials_parent_id_idx" ON "_projects_page_v_blocks_testimonials" USING btree ("_parent_id");
  CREATE INDEX "_projects_page_v_blocks_testimonials_path_idx" ON "_projects_page_v_blocks_testimonials" USING btree ("_path");
  CREATE INDEX "_projects_page_v_blocks_faq_header_links_order_idx" ON "_projects_page_v_blocks_faq_header_links" USING btree ("_order");
  CREATE INDEX "_projects_page_v_blocks_faq_header_links_parent_id_idx" ON "_projects_page_v_blocks_faq_header_links" USING btree ("_parent_id");
  CREATE INDEX "_projects_page_v_blocks_faq_order_idx" ON "_projects_page_v_blocks_faq" USING btree ("_order");
  CREATE INDEX "_projects_page_v_blocks_faq_parent_id_idx" ON "_projects_page_v_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "_projects_page_v_blocks_faq_path_idx" ON "_projects_page_v_blocks_faq" USING btree ("_path");
  CREATE INDEX "_projects_page_v_blocks_call_to_action_header_links_order_idx" ON "_projects_page_v_blocks_call_to_action_header_links" USING btree ("_order");
  CREATE INDEX "_projects_page_v_blocks_call_to_action_header_link_ea13ac5d_idx" ON "_projects_page_v_blocks_call_to_action_header_links" USING btree ("_parent_id");
  CREATE INDEX "_projects_page_v_blocks_call_to_action_order_idx" ON "_projects_page_v_blocks_call_to_action" USING btree ("_order");
  CREATE INDEX "_projects_page_v_blocks_call_to_action_parent_id_idx" ON "_projects_page_v_blocks_call_to_action" USING btree ("_parent_id");
  CREATE INDEX "_projects_page_v_blocks_call_to_action_path_idx" ON "_projects_page_v_blocks_call_to_action" USING btree ("_path");
  CREATE INDEX "_projects_page_v_blocks_form_header_links_order_idx" ON "_projects_page_v_blocks_form_header_links" USING btree ("_order");
  CREATE INDEX "_projects_page_v_blocks_form_header_links_parent_id_idx" ON "_projects_page_v_blocks_form_header_links" USING btree ("_parent_id");
  CREATE INDEX "_projects_page_v_blocks_form_order_idx" ON "_projects_page_v_blocks_form" USING btree ("_order");
  CREATE INDEX "_projects_page_v_blocks_form_parent_id_idx" ON "_projects_page_v_blocks_form" USING btree ("_parent_id");
  CREATE INDEX "_projects_page_v_blocks_form_path_idx" ON "_projects_page_v_blocks_form" USING btree ("_path");
  CREATE INDEX "_projects_page_v_blocks_form_form_idx" ON "_projects_page_v_blocks_form" USING btree ("form_id");
  CREATE INDEX "_projects_page_v_version_hero_version_hero_image_idx" ON "_projects_page_v" USING btree ("version_hero_image_id");
  CREATE INDEX "_projects_page_v_version_meta_version_meta_image_idx" ON "_projects_page_v" USING btree ("version_meta_image_id");
  CREATE INDEX "_projects_page_v_version_version__status_idx" ON "_projects_page_v" USING btree ("version__status");
  CREATE INDEX "_projects_page_v_created_at_idx" ON "_projects_page_v" USING btree ("created_at");
  CREATE INDEX "_projects_page_v_updated_at_idx" ON "_projects_page_v" USING btree ("updated_at");
  CREATE INDEX "_projects_page_v_latest_idx" ON "_projects_page_v" USING btree ("latest");
  CREATE INDEX "_projects_page_v_rels_order_idx" ON "_projects_page_v_rels" USING btree ("order");
  CREATE INDEX "_projects_page_v_rels_parent_idx" ON "_projects_page_v_rels" USING btree ("parent_id");
  CREATE INDEX "_projects_page_v_rels_path_idx" ON "_projects_page_v_rels" USING btree ("path");
  CREATE INDEX "_projects_page_v_rels_pages_id_idx" ON "_projects_page_v_rels" USING btree ("pages_id");
  CREATE INDEX "_projects_page_v_rels_utility_pages_id_idx" ON "_projects_page_v_rels" USING btree ("utility_pages_id");
  CREATE INDEX "_projects_page_v_rels_posts_id_idx" ON "_projects_page_v_rels" USING btree ("posts_id");
  CREATE INDEX "_projects_page_v_rels_projects_id_idx" ON "_projects_page_v_rels" USING btree ("projects_id");
  CREATE INDEX "_projects_page_v_rels_documents_id_idx" ON "_projects_page_v_rels" USING btree ("documents_id");
  CREATE INDEX "_projects_page_v_rels_testimonials_id_idx" ON "_projects_page_v_rels" USING btree ("testimonials_id");
  CREATE INDEX "_projects_page_v_rels_faqs_id_idx" ON "_projects_page_v_rels" USING btree ("faqs_id");
  CREATE INDEX "header_nav_items_order_idx" ON "header_nav_items" USING btree ("_order");
  CREATE INDEX "header_nav_items_parent_id_idx" ON "header_nav_items" USING btree ("_parent_id");
  CREATE INDEX "header_rels_order_idx" ON "header_rels" USING btree ("order");
  CREATE INDEX "header_rels_parent_idx" ON "header_rels" USING btree ("parent_id");
  CREATE INDEX "header_rels_path_idx" ON "header_rels" USING btree ("path");
  CREATE INDEX "header_rels_pages_id_idx" ON "header_rels" USING btree ("pages_id");
  CREATE INDEX "header_rels_utility_pages_id_idx" ON "header_rels" USING btree ("utility_pages_id");
  CREATE INDEX "header_rels_posts_id_idx" ON "header_rels" USING btree ("posts_id");
  CREATE INDEX "header_rels_projects_id_idx" ON "header_rels" USING btree ("projects_id");
  CREATE INDEX "header_rels_documents_id_idx" ON "header_rels" USING btree ("documents_id");
  CREATE INDEX "footer_columns_links_order_idx" ON "footer_columns_links" USING btree ("_order");
  CREATE INDEX "footer_columns_links_parent_id_idx" ON "footer_columns_links" USING btree ("_parent_id");
  CREATE INDEX "footer_columns_order_idx" ON "footer_columns" USING btree ("_order");
  CREATE INDEX "footer_columns_parent_id_idx" ON "footer_columns" USING btree ("_parent_id");
  CREATE INDEX "footer_legal_links_order_idx" ON "footer_legal_links" USING btree ("_order");
  CREATE INDEX "footer_legal_links_parent_id_idx" ON "footer_legal_links" USING btree ("_parent_id");
  CREATE INDEX "footer_rels_order_idx" ON "footer_rels" USING btree ("order");
  CREATE INDEX "footer_rels_parent_idx" ON "footer_rels" USING btree ("parent_id");
  CREATE INDEX "footer_rels_path_idx" ON "footer_rels" USING btree ("path");
  CREATE INDEX "footer_rels_pages_id_idx" ON "footer_rels" USING btree ("pages_id");
  CREATE INDEX "footer_rels_utility_pages_id_idx" ON "footer_rels" USING btree ("utility_pages_id");
  CREATE INDEX "footer_rels_posts_id_idx" ON "footer_rels" USING btree ("posts_id");
  CREATE INDEX "footer_rels_projects_id_idx" ON "footer_rels" USING btree ("projects_id");
  CREATE INDEX "footer_rels_documents_id_idx" ON "footer_rels" USING btree ("documents_id");
  CREATE INDEX "site_settings_social_profiles_order_idx" ON "site_settings_social_profiles" USING btree ("_order");
  CREATE INDEX "site_settings_social_profiles_parent_id_idx" ON "site_settings_social_profiles" USING btree ("_parent_id");
  CREATE INDEX "site_settings_default_image_idx" ON "site_settings" USING btree ("default_image_id");
  CREATE INDEX "site_settings_favicon_idx" ON "site_settings" USING btree ("favicon_id");
  CREATE INDEX "site_settings_logo_idx" ON "site_settings" USING btree ("logo_id");`)
}

// Deletes everything in the database.
export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "documents" CASCADE;
  DROP TABLE "categories" CASCADE;
  DROP TABLE "posts_blocks_callout" CASCADE;
  DROP TABLE "posts" CASCADE;
  DROP TABLE "posts_rels" CASCADE;
  DROP TABLE "_posts_v_blocks_callout" CASCADE;
  DROP TABLE "_posts_v" CASCADE;
  DROP TABLE "_posts_v_rels" CASCADE;
  DROP TABLE "pages_blocks_content_layout_header_links" CASCADE;
  DROP TABLE "pages_blocks_rich_text_links" CASCADE;
  DROP TABLE "pages_blocks_rich_text" CASCADE;
  DROP TABLE "pages_blocks_image" CASCADE;
  DROP TABLE "pages_blocks_content_layout" CASCADE;
  DROP TABLE "pages_blocks_card_grid_header_links" CASCADE;
  DROP TABLE "pages_blocks_card_grid_cards" CASCADE;
  DROP TABLE "pages_blocks_card_grid" CASCADE;
  DROP TABLE "pages_blocks_collection_list_header_links" CASCADE;
  DROP TABLE "pages_blocks_collection_list" CASCADE;
  DROP TABLE "pages_blocks_steps_header_links" CASCADE;
  DROP TABLE "pages_blocks_steps_steps" CASCADE;
  DROP TABLE "pages_blocks_steps" CASCADE;
  DROP TABLE "pages_blocks_testimonials_header_links" CASCADE;
  DROP TABLE "pages_blocks_testimonials" CASCADE;
  DROP TABLE "pages_blocks_faq_header_links" CASCADE;
  DROP TABLE "pages_blocks_faq" CASCADE;
  DROP TABLE "pages_blocks_call_to_action_header_links" CASCADE;
  DROP TABLE "pages_blocks_call_to_action" CASCADE;
  DROP TABLE "pages_blocks_form_header_links" CASCADE;
  DROP TABLE "pages_blocks_form" CASCADE;
  DROP TABLE "pages" CASCADE;
  DROP TABLE "pages_rels" CASCADE;
  DROP TABLE "_pages_v_blocks_content_layout_header_links" CASCADE;
  DROP TABLE "_pages_v_blocks_rich_text_links" CASCADE;
  DROP TABLE "_pages_v_blocks_rich_text" CASCADE;
  DROP TABLE "_pages_v_blocks_image" CASCADE;
  DROP TABLE "_pages_v_blocks_content_layout" CASCADE;
  DROP TABLE "_pages_v_blocks_card_grid_header_links" CASCADE;
  DROP TABLE "_pages_v_blocks_card_grid_cards" CASCADE;
  DROP TABLE "_pages_v_blocks_card_grid" CASCADE;
  DROP TABLE "_pages_v_blocks_collection_list_header_links" CASCADE;
  DROP TABLE "_pages_v_blocks_collection_list" CASCADE;
  DROP TABLE "_pages_v_blocks_steps_header_links" CASCADE;
  DROP TABLE "_pages_v_blocks_steps_steps" CASCADE;
  DROP TABLE "_pages_v_blocks_steps" CASCADE;
  DROP TABLE "_pages_v_blocks_testimonials_header_links" CASCADE;
  DROP TABLE "_pages_v_blocks_testimonials" CASCADE;
  DROP TABLE "_pages_v_blocks_faq_header_links" CASCADE;
  DROP TABLE "_pages_v_blocks_faq" CASCADE;
  DROP TABLE "_pages_v_blocks_call_to_action_header_links" CASCADE;
  DROP TABLE "_pages_v_blocks_call_to_action" CASCADE;
  DROP TABLE "_pages_v_blocks_form_header_links" CASCADE;
  DROP TABLE "_pages_v_blocks_form" CASCADE;
  DROP TABLE "_pages_v" CASCADE;
  DROP TABLE "_pages_v_rels" CASCADE;
  DROP TABLE "utility_pages" CASCADE;
  DROP TABLE "_utility_pages_v" CASCADE;
  DROP TABLE "projects_blocks_content_layout_header_links" CASCADE;
  DROP TABLE "projects_blocks_rich_text_links" CASCADE;
  DROP TABLE "projects_blocks_rich_text" CASCADE;
  DROP TABLE "projects_blocks_image" CASCADE;
  DROP TABLE "projects_blocks_content_layout" CASCADE;
  DROP TABLE "projects_blocks_card_grid_header_links" CASCADE;
  DROP TABLE "projects_blocks_card_grid_cards" CASCADE;
  DROP TABLE "projects_blocks_card_grid" CASCADE;
  DROP TABLE "projects_blocks_collection_list_header_links" CASCADE;
  DROP TABLE "projects_blocks_collection_list" CASCADE;
  DROP TABLE "projects_blocks_steps_header_links" CASCADE;
  DROP TABLE "projects_blocks_steps_steps" CASCADE;
  DROP TABLE "projects_blocks_steps" CASCADE;
  DROP TABLE "projects_blocks_testimonials_header_links" CASCADE;
  DROP TABLE "projects_blocks_testimonials" CASCADE;
  DROP TABLE "projects_blocks_faq_header_links" CASCADE;
  DROP TABLE "projects_blocks_faq" CASCADE;
  DROP TABLE "projects_blocks_call_to_action_header_links" CASCADE;
  DROP TABLE "projects_blocks_call_to_action" CASCADE;
  DROP TABLE "projects_blocks_form_header_links" CASCADE;
  DROP TABLE "projects_blocks_form" CASCADE;
  DROP TABLE "projects" CASCADE;
  DROP TABLE "projects_rels" CASCADE;
  DROP TABLE "_projects_v_blocks_content_layout_header_links" CASCADE;
  DROP TABLE "_projects_v_blocks_rich_text_links" CASCADE;
  DROP TABLE "_projects_v_blocks_rich_text" CASCADE;
  DROP TABLE "_projects_v_blocks_image" CASCADE;
  DROP TABLE "_projects_v_blocks_content_layout" CASCADE;
  DROP TABLE "_projects_v_blocks_card_grid_header_links" CASCADE;
  DROP TABLE "_projects_v_blocks_card_grid_cards" CASCADE;
  DROP TABLE "_projects_v_blocks_card_grid" CASCADE;
  DROP TABLE "_projects_v_blocks_collection_list_header_links" CASCADE;
  DROP TABLE "_projects_v_blocks_collection_list" CASCADE;
  DROP TABLE "_projects_v_blocks_steps_header_links" CASCADE;
  DROP TABLE "_projects_v_blocks_steps_steps" CASCADE;
  DROP TABLE "_projects_v_blocks_steps" CASCADE;
  DROP TABLE "_projects_v_blocks_testimonials_header_links" CASCADE;
  DROP TABLE "_projects_v_blocks_testimonials" CASCADE;
  DROP TABLE "_projects_v_blocks_faq_header_links" CASCADE;
  DROP TABLE "_projects_v_blocks_faq" CASCADE;
  DROP TABLE "_projects_v_blocks_call_to_action_header_links" CASCADE;
  DROP TABLE "_projects_v_blocks_call_to_action" CASCADE;
  DROP TABLE "_projects_v_blocks_form_header_links" CASCADE;
  DROP TABLE "_projects_v_blocks_form" CASCADE;
  DROP TABLE "_projects_v" CASCADE;
  DROP TABLE "_projects_v_rels" CASCADE;
  DROP TABLE "authors" CASCADE;
  DROP TABLE "_authors_v" CASCADE;
  DROP TABLE "faqs" CASCADE;
  DROP TABLE "_faqs_v" CASCADE;
  DROP TABLE "testimonials" CASCADE;
  DROP TABLE "_testimonials_v" CASCADE;
  DROP TABLE "forms_fields_options" CASCADE;
  DROP TABLE "forms_fields" CASCADE;
  DROP TABLE "forms_recipients" CASCADE;
  DROP TABLE "forms" CASCADE;
  DROP TABLE "_forms_v_version_fields_options" CASCADE;
  DROP TABLE "_forms_v_version_fields" CASCADE;
  DROP TABLE "_forms_v_version_recipients" CASCADE;
  DROP TABLE "_forms_v" CASCADE;
  DROP TABLE "form_submissions_answers" CASCADE;
  DROP TABLE "form_submissions" CASCADE;
  DROP TABLE "redirects" CASCADE;
  DROP TABLE "redirects_rels" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "home_blocks_content_layout_header_links" CASCADE;
  DROP TABLE "home_blocks_rich_text_links" CASCADE;
  DROP TABLE "home_blocks_rich_text" CASCADE;
  DROP TABLE "home_blocks_image" CASCADE;
  DROP TABLE "home_blocks_content_layout" CASCADE;
  DROP TABLE "home_blocks_card_grid_header_links" CASCADE;
  DROP TABLE "home_blocks_card_grid_cards" CASCADE;
  DROP TABLE "home_blocks_card_grid" CASCADE;
  DROP TABLE "home_blocks_collection_list_header_links" CASCADE;
  DROP TABLE "home_blocks_collection_list" CASCADE;
  DROP TABLE "home_blocks_steps_header_links" CASCADE;
  DROP TABLE "home_blocks_steps_steps" CASCADE;
  DROP TABLE "home_blocks_steps" CASCADE;
  DROP TABLE "home_blocks_testimonials_header_links" CASCADE;
  DROP TABLE "home_blocks_testimonials" CASCADE;
  DROP TABLE "home_blocks_faq_header_links" CASCADE;
  DROP TABLE "home_blocks_faq" CASCADE;
  DROP TABLE "home_blocks_call_to_action_header_links" CASCADE;
  DROP TABLE "home_blocks_call_to_action" CASCADE;
  DROP TABLE "home_blocks_form_header_links" CASCADE;
  DROP TABLE "home_blocks_form" CASCADE;
  DROP TABLE "home" CASCADE;
  DROP TABLE "home_rels" CASCADE;
  DROP TABLE "_home_v_blocks_content_layout_header_links" CASCADE;
  DROP TABLE "_home_v_blocks_rich_text_links" CASCADE;
  DROP TABLE "_home_v_blocks_rich_text" CASCADE;
  DROP TABLE "_home_v_blocks_image" CASCADE;
  DROP TABLE "_home_v_blocks_content_layout" CASCADE;
  DROP TABLE "_home_v_blocks_card_grid_header_links" CASCADE;
  DROP TABLE "_home_v_blocks_card_grid_cards" CASCADE;
  DROP TABLE "_home_v_blocks_card_grid" CASCADE;
  DROP TABLE "_home_v_blocks_collection_list_header_links" CASCADE;
  DROP TABLE "_home_v_blocks_collection_list" CASCADE;
  DROP TABLE "_home_v_blocks_steps_header_links" CASCADE;
  DROP TABLE "_home_v_blocks_steps_steps" CASCADE;
  DROP TABLE "_home_v_blocks_steps" CASCADE;
  DROP TABLE "_home_v_blocks_testimonials_header_links" CASCADE;
  DROP TABLE "_home_v_blocks_testimonials" CASCADE;
  DROP TABLE "_home_v_blocks_faq_header_links" CASCADE;
  DROP TABLE "_home_v_blocks_faq" CASCADE;
  DROP TABLE "_home_v_blocks_call_to_action_header_links" CASCADE;
  DROP TABLE "_home_v_blocks_call_to_action" CASCADE;
  DROP TABLE "_home_v_blocks_form_header_links" CASCADE;
  DROP TABLE "_home_v_blocks_form" CASCADE;
  DROP TABLE "_home_v" CASCADE;
  DROP TABLE "_home_v_rels" CASCADE;
  DROP TABLE "posts_page_blocks_content_layout_header_links" CASCADE;
  DROP TABLE "posts_page_blocks_rich_text_links" CASCADE;
  DROP TABLE "posts_page_blocks_rich_text" CASCADE;
  DROP TABLE "posts_page_blocks_image" CASCADE;
  DROP TABLE "posts_page_blocks_content_layout" CASCADE;
  DROP TABLE "posts_page_blocks_card_grid_header_links" CASCADE;
  DROP TABLE "posts_page_blocks_card_grid_cards" CASCADE;
  DROP TABLE "posts_page_blocks_card_grid" CASCADE;
  DROP TABLE "posts_page_blocks_collection_list_header_links" CASCADE;
  DROP TABLE "posts_page_blocks_collection_list" CASCADE;
  DROP TABLE "posts_page_blocks_steps_header_links" CASCADE;
  DROP TABLE "posts_page_blocks_steps_steps" CASCADE;
  DROP TABLE "posts_page_blocks_steps" CASCADE;
  DROP TABLE "posts_page_blocks_testimonials_header_links" CASCADE;
  DROP TABLE "posts_page_blocks_testimonials" CASCADE;
  DROP TABLE "posts_page_blocks_faq_header_links" CASCADE;
  DROP TABLE "posts_page_blocks_faq" CASCADE;
  DROP TABLE "posts_page_blocks_call_to_action_header_links" CASCADE;
  DROP TABLE "posts_page_blocks_call_to_action" CASCADE;
  DROP TABLE "posts_page_blocks_form_header_links" CASCADE;
  DROP TABLE "posts_page_blocks_form" CASCADE;
  DROP TABLE "posts_page" CASCADE;
  DROP TABLE "posts_page_rels" CASCADE;
  DROP TABLE "_posts_page_v_blocks_content_layout_header_links" CASCADE;
  DROP TABLE "_posts_page_v_blocks_rich_text_links" CASCADE;
  DROP TABLE "_posts_page_v_blocks_rich_text" CASCADE;
  DROP TABLE "_posts_page_v_blocks_image" CASCADE;
  DROP TABLE "_posts_page_v_blocks_content_layout" CASCADE;
  DROP TABLE "_posts_page_v_blocks_card_grid_header_links" CASCADE;
  DROP TABLE "_posts_page_v_blocks_card_grid_cards" CASCADE;
  DROP TABLE "_posts_page_v_blocks_card_grid" CASCADE;
  DROP TABLE "_posts_page_v_blocks_collection_list_header_links" CASCADE;
  DROP TABLE "_posts_page_v_blocks_collection_list" CASCADE;
  DROP TABLE "_posts_page_v_blocks_steps_header_links" CASCADE;
  DROP TABLE "_posts_page_v_blocks_steps_steps" CASCADE;
  DROP TABLE "_posts_page_v_blocks_steps" CASCADE;
  DROP TABLE "_posts_page_v_blocks_testimonials_header_links" CASCADE;
  DROP TABLE "_posts_page_v_blocks_testimonials" CASCADE;
  DROP TABLE "_posts_page_v_blocks_faq_header_links" CASCADE;
  DROP TABLE "_posts_page_v_blocks_faq" CASCADE;
  DROP TABLE "_posts_page_v_blocks_call_to_action_header_links" CASCADE;
  DROP TABLE "_posts_page_v_blocks_call_to_action" CASCADE;
  DROP TABLE "_posts_page_v_blocks_form_header_links" CASCADE;
  DROP TABLE "_posts_page_v_blocks_form" CASCADE;
  DROP TABLE "_posts_page_v" CASCADE;
  DROP TABLE "_posts_page_v_rels" CASCADE;
  DROP TABLE "projects_page_blocks_content_layout_header_links" CASCADE;
  DROP TABLE "projects_page_blocks_rich_text_links" CASCADE;
  DROP TABLE "projects_page_blocks_rich_text" CASCADE;
  DROP TABLE "projects_page_blocks_image" CASCADE;
  DROP TABLE "projects_page_blocks_content_layout" CASCADE;
  DROP TABLE "projects_page_blocks_card_grid_header_links" CASCADE;
  DROP TABLE "projects_page_blocks_card_grid_cards" CASCADE;
  DROP TABLE "projects_page_blocks_card_grid" CASCADE;
  DROP TABLE "projects_page_blocks_collection_list_header_links" CASCADE;
  DROP TABLE "projects_page_blocks_collection_list" CASCADE;
  DROP TABLE "projects_page_blocks_steps_header_links" CASCADE;
  DROP TABLE "projects_page_blocks_steps_steps" CASCADE;
  DROP TABLE "projects_page_blocks_steps" CASCADE;
  DROP TABLE "projects_page_blocks_testimonials_header_links" CASCADE;
  DROP TABLE "projects_page_blocks_testimonials" CASCADE;
  DROP TABLE "projects_page_blocks_faq_header_links" CASCADE;
  DROP TABLE "projects_page_blocks_faq" CASCADE;
  DROP TABLE "projects_page_blocks_call_to_action_header_links" CASCADE;
  DROP TABLE "projects_page_blocks_call_to_action" CASCADE;
  DROP TABLE "projects_page_blocks_form_header_links" CASCADE;
  DROP TABLE "projects_page_blocks_form" CASCADE;
  DROP TABLE "projects_page" CASCADE;
  DROP TABLE "projects_page_rels" CASCADE;
  DROP TABLE "_projects_page_v_blocks_content_layout_header_links" CASCADE;
  DROP TABLE "_projects_page_v_blocks_rich_text_links" CASCADE;
  DROP TABLE "_projects_page_v_blocks_rich_text" CASCADE;
  DROP TABLE "_projects_page_v_blocks_image" CASCADE;
  DROP TABLE "_projects_page_v_blocks_content_layout" CASCADE;
  DROP TABLE "_projects_page_v_blocks_card_grid_header_links" CASCADE;
  DROP TABLE "_projects_page_v_blocks_card_grid_cards" CASCADE;
  DROP TABLE "_projects_page_v_blocks_card_grid" CASCADE;
  DROP TABLE "_projects_page_v_blocks_collection_list_header_links" CASCADE;
  DROP TABLE "_projects_page_v_blocks_collection_list" CASCADE;
  DROP TABLE "_projects_page_v_blocks_steps_header_links" CASCADE;
  DROP TABLE "_projects_page_v_blocks_steps_steps" CASCADE;
  DROP TABLE "_projects_page_v_blocks_steps" CASCADE;
  DROP TABLE "_projects_page_v_blocks_testimonials_header_links" CASCADE;
  DROP TABLE "_projects_page_v_blocks_testimonials" CASCADE;
  DROP TABLE "_projects_page_v_blocks_faq_header_links" CASCADE;
  DROP TABLE "_projects_page_v_blocks_faq" CASCADE;
  DROP TABLE "_projects_page_v_blocks_call_to_action_header_links" CASCADE;
  DROP TABLE "_projects_page_v_blocks_call_to_action" CASCADE;
  DROP TABLE "_projects_page_v_blocks_form_header_links" CASCADE;
  DROP TABLE "_projects_page_v_blocks_form" CASCADE;
  DROP TABLE "_projects_page_v" CASCADE;
  DROP TABLE "_projects_page_v_rels" CASCADE;
  DROP TABLE "header_nav_items" CASCADE;
  DROP TABLE "header" CASCADE;
  DROP TABLE "header_rels" CASCADE;
  DROP TABLE "footer_columns_links" CASCADE;
  DROP TABLE "footer_columns" CASCADE;
  DROP TABLE "footer_legal_links" CASCADE;
  DROP TABLE "footer" CASCADE;
  DROP TABLE "footer_rels" CASCADE;
  DROP TABLE "site_settings_social_profiles" CASCADE;
  DROP TABLE "site_settings" CASCADE;
  DROP TYPE "public"."enum_users_role";
  DROP TYPE "public"."enum_hero_layout";
  DROP TYPE "public"."enum_section_surface";
  DROP TYPE "public"."enum_link_type";
  DROP TYPE "public"."enum_link_fixed_page";
  DROP TYPE "public"."enum_link_appearance";
  DROP TYPE "public"."enum_posts_status";
  DROP TYPE "public"."enum__posts_v_version_status";
  DROP TYPE "public"."enum_cell_width";
  DROP TYPE "public"."enum_section_header_layout";
  DROP TYPE "public"."enum_pages_blocks_collection_list_source";
  DROP TYPE "public"."enum_pages_blocks_testimonials_layout";
  DROP TYPE "public"."enum_pages_status";
  DROP TYPE "public"."enum__pages_v_blocks_collection_list_source";
  DROP TYPE "public"."enum__pages_v_blocks_testimonials_layout";
  DROP TYPE "public"."enum__pages_v_version_status";
  DROP TYPE "public"."enum_utility_pages_status";
  DROP TYPE "public"."enum__utility_pages_v_version_status";
  DROP TYPE "public"."enum_projects_blocks_collection_list_source";
  DROP TYPE "public"."enum_projects_blocks_testimonials_layout";
  DROP TYPE "public"."enum_projects_status";
  DROP TYPE "public"."enum__projects_v_blocks_collection_list_source";
  DROP TYPE "public"."enum__projects_v_blocks_testimonials_layout";
  DROP TYPE "public"."enum__projects_v_version_status";
  DROP TYPE "public"."enum_authors_status";
  DROP TYPE "public"."enum__authors_v_version_status";
  DROP TYPE "public"."enum_faqs_status";
  DROP TYPE "public"."enum__faqs_v_version_status";
  DROP TYPE "public"."enum_testimonials_status";
  DROP TYPE "public"."enum__testimonials_v_version_status";
  DROP TYPE "public"."enum_forms_fields_type";
  DROP TYPE "public"."enum_forms_status";
  DROP TYPE "public"."enum__forms_v_version_fields_type";
  DROP TYPE "public"."enum__forms_v_version_status";
  DROP TYPE "public"."enum_form_submissions_email_status";
  DROP TYPE "public"."enum_home_blocks_collection_list_source";
  DROP TYPE "public"."enum_home_blocks_testimonials_layout";
  DROP TYPE "public"."enum_home_status";
  DROP TYPE "public"."enum__home_v_blocks_collection_list_source";
  DROP TYPE "public"."enum__home_v_blocks_testimonials_layout";
  DROP TYPE "public"."enum__home_v_version_status";
  DROP TYPE "public"."enum_posts_page_blocks_collection_list_source";
  DROP TYPE "public"."enum_posts_page_blocks_testimonials_layout";
  DROP TYPE "public"."enum_posts_page_status";
  DROP TYPE "public"."enum__posts_page_v_blocks_collection_list_source";
  DROP TYPE "public"."enum__posts_page_v_blocks_testimonials_layout";
  DROP TYPE "public"."enum__posts_page_v_version_status";
  DROP TYPE "public"."enum_projects_page_blocks_collection_list_source";
  DROP TYPE "public"."enum_projects_page_blocks_testimonials_layout";
  DROP TYPE "public"."enum_projects_page_status";
  DROP TYPE "public"."enum__projects_page_v_blocks_collection_list_source";
  DROP TYPE "public"."enum__projects_page_v_blocks_testimonials_layout";
  DROP TYPE "public"."enum__projects_page_v_version_status";`)
}
