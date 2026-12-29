CREATE TABLE "payments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"pidx" varchar(256) NOT NULL,
	"payment_url" text NOT NULL,
	"amount" integer NOT NULL,
	"status" varchar(64) DEFAULT 'Initiated' NOT NULL,
	"transaction_id" varchar(256),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "payments_pidx_unique" UNIQUE("pidx")
);
--> statement-breakpoint
ALTER TABLE "order_item" DROP CONSTRAINT "order_item_product_id_product_id_fk";
--> statement-breakpoint
ALTER TABLE "category" ADD COLUMN "image_url" text;--> statement-breakpoint
ALTER TABLE "category" ADD COLUMN "public_id" varchar(255);--> statement-breakpoint
ALTER TABLE "order_item" ADD COLUMN "measurements" json;--> statement-breakpoint
ALTER TABLE "order_item" ADD COLUMN "selected_customisation" json NOT NULL;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "fulfillment_status" varchar(32) DEFAULT 'received' NOT NULL;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_item" ADD CONSTRAINT "order_item_product_id_product_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."product"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_item" DROP COLUMN "selected_costimisation";