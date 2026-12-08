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
	/** Home address: needed as a contract party and, for providers, for the platform tax report (PStTG) */
	street: text("street"),
	postalCode: text("postal_code"),
	addressCity: text("address_city"),
	/** ISO date, required from providers by the PStTG */
	birthDate: date("birth_date"),
	/** German tax id (Steuer-ID), required from providers of services and sales by the PStTG */
	taxId: text("tax_id"),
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
		/** Set when Vertragsmarkt blocked the listing after a report (DSA); the seller cannot publish it again */
		blockedReason: text("blocked_reason"),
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

export const offerType = pgEnum("offer_type", ["miete", "kauf", "tausch", "leihe", "dienst", "werk"]);
export const offerStatus = pgEnum("offer_status", ["draft", "active", "closed", "blocked"]);
export const priceUnit = pgEnum("price_unit", ["einmalig", "monatlich", "taeglich", "keiner"]);
export const agreementStatus = pgEnum("agreement_status", [
	"requested",
	"declined",
	"withdrawn",
	"awaiting_fee",
	"concluded",
]);

/** A contract a user offers from a template (rent, sale, swap, loan, service, work) */
export const offers = pgTable(
	"offers",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		providerId: uuid("provider_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		type: offerType("type").notNull(),
		title: text("title").notNull(),
		/** Subject of the contract; appears in the contract text */
		description: text("description").notNull(),
		city: text("city").notNull(),
		images: text("images").array().notNull().default(sql`'{}'::text[]`),
		/** In cents; 0 for loans and swaps */
		price: integer("price").notNull().default(0),
		priceUnit: priceUnit("price_unit").notNull(),
		/** Monthly contracts: minimum term in months */
		minTermMonths: integer("min_term_months"),
		/** Monthly contracts: notice period in weeks (2 or 4) */
		noticeWeeks: integer("notice_weeks"),
		/** Daily rent and loans: longest period in days */
		maxDays: integer("max_days"),
		/** Rent: deposit in cents */
		deposit: integer("deposit").notNull().default(0),
		/** Items: condition, see CONDITIONS */
		condition: text("condition"),
		knownDefects: text("known_defects"),
		/** Swap: what the provider wants in exchange */
		exchangeWanted: text("exchange_wanted"),
		/** Work: days until the result is delivered */
		deliveryDays: integer("delivery_days"),
		/** Work: rights of use the customer gets (keine, einfach, ausschliesslich) */
		rights: text("rights"),
		handover: text("handover"),
		paymentMethod: text("payment_method"),
		status: offerStatus("status").notNull().default("draft"),
		/** The provider declared to act as a private person, not as a trader (§ 312l BGB, Art. 246d EGBGB) */
		privateDeclaredAt: timestamp("private_declared_at", { withTimezone: true }),
		blockedReason: text("blocked_reason"),
		createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
		updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
	},
	(t) => [index("offers_provider_idx").on(t.providerId), index("offers_status_idx").on(t.status)],
);

/** A customer's request for an offer and, once accepted, the concluded contract with its fixed text */
export const agreements = pgTable(
	"agreements",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		/** Human readable contract number, e.g. VM-2026-4F7K2Q */
		number: text("number").notNull().unique(),
		offerId: uuid("offer_id")
			.notNull()
			.references(() => offers.id, { onDelete: "restrict" }),
		providerId: uuid("provider_id")
			.notNull()
			.references(() => users.id, { onDelete: "restrict" }),
		customerId: uuid("customer_id")
			.notNull()
			.references(() => users.id, { onDelete: "restrict" }),
		status: agreementStatus("status").notNull().default("requested"),
		message: text("message"),
		/** Swap: what the customer gives */
		customerItem: text("customer_item"),
		startDate: date("start_date"),
		endDate: date("end_date"),
		/** Terms the customer requested, fixed at request time */
		terms: text("terms").notNull(),
		templateVersion: text("template_version").notNull(),
		/** Value of the contract in cents (basis of the fee) and the fee the provider pays Vertragsmarkt */
		value: integer("value").notNull(),
		fee: integer("fee").notNull(),
		feeSessionId: text("fee_session_id"),
		feePaidAt: timestamp("fee_paid_at", { withTimezone: true }),
		/** The provider asked to start the service before the withdrawal period ended (§ 356 Abs. 4 BGB) */
		feeWaiverAt: timestamp("fee_waiver_at", { withTimezone: true }),
		/** Complete contract document with both parties, fixed when concluded, and its SHA-256 */
		document: text("document"),
		documentHash: text("document_hash"),
		requestedAt: timestamp("requested_at", { withTimezone: true }).notNull().defaultNow(),
		respondedAt: timestamp("responded_at", { withTimezone: true }),
		concludedAt: timestamp("concluded_at", { withTimezone: true }),
		terminatedAt: timestamp("terminated_at", { withTimezone: true }),
		terminatedBy: uuid("terminated_by"),
		/** ISO date the contract ends after a notice */
		terminationEffective: date("termination_effective"),
	},
	(t) => [
		index("agreements_provider_idx").on(t.providerId),
		index("agreements_customer_idx").on(t.customerId),
		index("agreements_offer_idx").on(t.offerId),
	],
);

/** Notices about illegal or forbidden listings (Art. 16 DSA) */
export const reports = pgTable("reports", {
	id: uuid("id").primaryKey().defaultRandom(),
	/** "angebot" (own contract) or "vertrag" (contract transfer) */
	targetType: text("target_type").notNull(),
	targetId: uuid("target_id").notNull(),
	reason: text("reason").notNull(),
	explanation: text("explanation").notNull(),
	reporterName: text("reporter_name").notNull(),
	reporterEmail: text("reporter_email").notNull(),
	reporterId: uuid("reporter_id"),
	/** open, blocked, rejected */
	status: text("status").notNull().default("open"),
	decision: text("decision"),
	decidedAt: timestamp("decided_at", { withTimezone: true }),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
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

export const offersRelations = relations(offers, ({ one, many }) => ({
	provider: one(users, { fields: [offers.providerId], references: [users.id] }),
	agreements: many(agreements),
}));

export const agreementsRelations = relations(agreements, ({ one }) => ({
	offer: one(offers, { fields: [agreements.offerId], references: [offers.id] }),
	provider: one(users, { fields: [agreements.providerId], references: [users.id], relationName: "provider" }),
	customer: one(users, { fields: [agreements.customerId], references: [users.id], relationName: "customer" }),
}));

export type Offer = typeof offers.$inferSelect;
export type Agreement = typeof agreements.$inferSelect;
export type Report = typeof reports.$inferSelect;
export type User = typeof users.$inferSelect;
export type Contract = typeof contracts.$inferSelect;
export type Sale = typeof sales.$inferSelect;
