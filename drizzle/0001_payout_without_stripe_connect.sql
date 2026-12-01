CREATE TYPE "public"."payout_method" AS ENUM('iban', 'paypal');--> statement-breakpoint
CREATE TYPE "public"."payout_status" AS ENUM('pending', 'paid');--> statement-breakpoint
ALTER TABLE "users" DROP CONSTRAINT "users_stripe_account_id_unique";--> statement-breakpoint
ALTER TABLE "sales" ADD COLUMN "payout_status" "payout_status" DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE "sales" ADD COLUMN "paid_out_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "payout_method" "payout_method";--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "payout_holder" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "payout_iban" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "payout_paypal_email" text;--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "stripe_account_id";--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "payouts_enabled";