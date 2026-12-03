ALTER TABLE "contracts" ADD COLUMN "remaining_months_set_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "contracts" ADD COLUMN "contract_number" text;--> statement-breakpoint
ALTER TABLE "contracts" ADD COLUMN "transfer_commitment_at" timestamp with time zone;--> statement-breakpoint
-- Existing contracts: the remaining term was entered when the seller last saved them
UPDATE "contracts" SET "remaining_months_set_at" = "updated_at";
