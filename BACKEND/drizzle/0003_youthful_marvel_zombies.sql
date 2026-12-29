ALTER TABLE "product_images" ALTER COLUMN "image_url" SET DATA TYPE varchar(512);--> statement-breakpoint
ALTER TABLE "product_images" ADD COLUMN IF NOT EXISTS "public_id" varchar(255) NOT NULL;--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "product_images" ADD CONSTRAINT "product_images_public_id_unique" UNIQUE("public_id");
EXCEPTION
 WHEN duplicate_table OR duplicate_object THEN NULL;
END $$;