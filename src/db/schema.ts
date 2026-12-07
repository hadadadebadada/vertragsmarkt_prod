import { relations, sql } from "drizzle-orm";
import {
	boolean,
	date,
	index,
	integer,
	pgEnum,
	pgTable,
	primaryKey,
	text,
	timestamp,
	uuid,
} from "drizzle-orm/pg-core";

export const contractStatus = pgEnum("contract_status", ["draft", "active", "sold"]);
export const saleStatus = pgEnum("sale_status", ["pending", "paid", "expired"]);
export const payoutMethod = pgEnum("payout_method", ["iban", "paypal"]);
export const payoutStatus = pgEnum("payout_status", ["pending", "paid"]);

export const users = pgTable("users", {
	id: uuid("id").primaryKey().defaultRandom(),
	email: text("email").notNull().unique(),
	name: text("name").notNull(),
	/** null for accounts that sign in with Google */
	passwordHash: text("password_hash"),
	/** Google account id ("sub") */
	googleId: text("google_id").unique(),
	/** How Vertragsmarkt pays the seller after a sale (the buyer pays Vertragsmarkt, we forward the money) */
	payoutMethod: payoutMethod("payout_method"),
	/** Account holder, for IBAN payouts */
	payoutHolder: text("payout_holder"),
	payoutIban: text("payout_iban"),
	payoutPaypalEmail: text("payout_paypal_email"),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const contracts = pgTable(
	"contracts",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		sellerId: uuid("seller_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		/** Kind of contract, see CATEGORIES in marketplace-shared */
		category: text("category").notNull().default("mobilfunk"),
		/** Provider (mobile network, gym, zoo, newspaper …) */
		provider: text("provider").notNull(),
		city: text("city"),
		/** Keys of the uploaded images in the S3 bucket */
		images: text("images").array().notNull().default(sql`'{}'::text[]`),
		tariff: text("tariff").notNull(),
		description: text("description").notNull().default(""),
		/** What the seller currently pays the provider per month, in cents */
		monthlyFee: integer("monthly_fee").notNull(),
		/** Months left when the seller last saved the contract; the current value is derived from it, see `currentRemainingMonths` */
		remainingMonths: integer("remaining_months").notNull(),
		remainingMonthsSetAt: timestamp("remaining_months_set_at", { withTimezone: true }).notNull().defaultNow(),
		/** Mobile number / contract number the buyer takes over; only shown to the buyer after the purchase */
		contractNumber: text("contract_number"),
		/** The seller chose to show the number to everyone, e.g. because it is a special number worth more */
		showContractNumber: boolean("show_contract_number").notNull().default(false),
		/** When the seller committed to transfer the contract to the buyer after a sale */
		transferCommitmentAt: timestamp("transfer_commitment_at", { withTimezone: true }),
		dataVolume: text("data_volume"),
		/** Price the buyer pays for taking over the contract, in cents */
		price: integer("price").notNull(),
		status: contractStatus("status").notNull().default("draft"),
		/** While a buyer is in Stripe Checkout the contract is reserved for them */
		reservedUntil: timestamp("reserved_until", { withTimezone: true }),
		reservedSessionId: text("reserved_session_id"),
		buyerId: uuid("buyer_id").references(() => users.id, { onDelete: "set null" }),
		soldAt: timestamp("sold_at", { withTimezone: true }),
		createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
		updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
	},
	(t) => [
		index("contracts_seller_idx").on(t.sellerId),
		index("contracts_status_idx").on(t.status),
		index("contracts_category_idx").on(t.category),
	],
);

export const sales = pgTable("sales", {
	id: uuid("id").primaryKey().defaultRandom(),
	contractId: uuid("contract_id")
		.notNull()
		.references(() => contracts.id, { onDelete: "cascade" }),
	buyerId: uuid("buyer_id")
		.notNull()
		.references(() => users.id, { onDelete: "cascade" }),
	sellerId: uuid("seller_id")
		.notNull()
		.references(() => users.id, { onDelete: "cascade" }),
	amount: integer("amount").notNull(),
	/** Vertragsmarkt's platform fee (5 %); the seller is paid `amount - fee` */
	fee: integer("fee").notNull(),
	checkoutSessionId: text("checkout_session_id").notNull().unique(),
	paymentIntentId: text("payment_intent_id"),
	status: saleStatus("status").notNull().default("pending"),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
	paidAt: timestamp("paid_at", { withTimezone: true }),
	/** Whether Vertragsmarkt has already transferred the seller's share */
	payoutStatus: payoutStatus("payout_status").notNull().default("pending"),
	paidOutAt: timestamp("paid_out_at", { withTimezone: true }),
});

/** Anonymous page view counter: no cookies, IP addresses or user ids */
export const pageViews = pgTable(
	"page_views",
	{
		day: date("day").notNull(),
		path: text("path").notNull(),
		views: integer("views").notNull().default(1),
	},
	(t) => [primaryKey({ columns: [t.day, t.path] })],
);

export const usersRelations = relations(users, ({ many }) => ({
	contracts: many(contracts, { relationName: "seller" }),
}));

export const contractsRelations = relations(contracts, ({ one }) => ({
	seller: one(users, { fields: [contracts.sellerId], references: [users.id], relationName: "seller" }),
	buyer: one(users, { fields: [contracts.buyerId], references: [users.id], relationName: "buyer" }),
}));

export const salesRelations = relations(sales, ({ one }) => ({
	contract: one(contracts, { fields: [sales.contractId], references: [contracts.id] }),
	seller: one(users, { fields: [sales.sellerId], references: [users.id] }),
}));

export type User = typeof users.$inferSelect;
export type Contract = typeof contracts.$inferSelect;
export type Sale = typeof sales.$inferSelect;
