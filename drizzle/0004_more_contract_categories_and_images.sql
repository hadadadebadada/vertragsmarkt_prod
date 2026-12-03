ALTER TABLE "contracts" ADD COLUMN "category" text DEFAULT 'mobilfunk' NOT NULL;--> statement-breakpoint
ALTER TABLE "contracts" ADD COLUMN "city" text;--> statement-breakpoint
ALTER TABLE "contracts" ADD COLUMN "images" text[] DEFAULT '{}'::text[] NOT NULL;--> statement-breakpoint
CREATE INDEX "contracts_category_idx" ON "contracts" USING btree ("category");