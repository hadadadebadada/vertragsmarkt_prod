import "server-only";
import { type Contract, type Sale, type User, contracts, getDb, sales, users } from "@/db";
import { publicUrl } from "@/env.mjs";
import { getStripe } from "@/lib/monthly-payment";
import { and, desc, eq, ilike, isNull, lt, lte, or, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import type Stripe from "stripe";
import { sendMail } from "./mail";
import {
	type CategoryKey,
	type MarketSort,
	categoryOf,
	currentRemainingMonths,
	formatEuro,
	hasPayoutDetails,
	platformFee,
	sellerPayout,
	transferInfo,
} from "./marketplace-shared";
import { notifyPurchaseStarted } from "./notifications";

export * from "./marketplace-shared";

/** How long a contract is held for a buyer in checkout. Stripe's minimum session lifetime is 30 min. */
const RESERVATION_MINUTES = 31;

const notReserved = () => or(isNull(contracts.reservedUntil), lt(contracts.reservedUntil, sql`now()`));

export const isReserved = (contract: Pick<Contract, "reservedUntil">) =>
	!!contract.reservedUntil && contract.reservedUntil.getTime() > Date.now();

/*──────────────── Queries ────────────────*/

export type MarketFilters = {
	category?: CategoryKey;
	/** Matches provider, contract name, city and description */
	q?: string;
	/** Highest price in cents */
	maxPrice?: number;
	sort?: MarketSort;
	limit?: number;
};

const escapeLike = (value: string) => value.replace(/[\\%_]/g, "\\$&");

export async function listMarketContracts({
	category,
	q,
	maxPrice,
	sort = "neu",
	limit = 100,
}: MarketFilters = {}) {
	const term = q?.trim().slice(0, 80);
	const active = await getDb()
		.select()
		.from(contracts)
		.where(
			and(
				eq(contracts.status, "active"),
				category ? eq(contracts.category, category) : undefined,
				maxPrice !== undefined ? lte(contracts.price, maxPrice) : undefined,
				term
					? or(
							ilike(contracts.provider, `%${escapeLike(term)}%`),
							ilike(contracts.tariff, `%${escapeLike(term)}%`),
							ilike(contracts.city, `%${escapeLike(term)}%`),
							ilike(contracts.description, `%${escapeLike(term)}%`),
						)
					: undefined,
			),
		)
		.orderBy(desc(contracts.createdAt));
	// The term counts down while a contract is online; once it is used up the contract disappears
	const live = active.filter((c) => currentRemainingMonths(c) >= 1);
	if (sort === "preis-auf") live.sort((a, b) => a.price - b.price);
	if (sort === "preis-ab") live.sort((a, b) => b.price - a.price);
	if (sort === "monatlich-auf") live.sort((a, b) => a.monthlyFee - b.monthlyFee);
	return live.slice(0, limit);
}

export async function getMarketContract(id: string) {
	if (!isUuid(id)) return null;
	const contract = await getDb().query.contracts.findFirst({
		where: eq(contracts.id, id),
		with: { seller: { columns: { id: true, name: true } } },
	});
	return contract ?? null;
}

export async function getOwnContract(userId: string, id: string) {
	if (!isUuid(id)) return null;
	const contract = await getDb().query.contracts.findFirst({
		where: and(eq(contracts.id, id), eq(contracts.sellerId, userId)),
		with: { buyer: { columns: { name: true, email: true } } },
	});
	return contract ?? null;
}

export async function listOwnContracts(userId: string) {
	return getDb().query.contracts.findMany({
		where: eq(contracts.sellerId, userId),
		orderBy: desc(contracts.updatedAt),
		with: { buyer: { columns: { name: true, email: true } } },
	});
}

export async function listPurchases(userId: string) {
	return getDb().query.contracts.findMany({
		where: and(eq(contracts.buyerId, userId), eq(contracts.status, "sold")),
		orderBy: desc(contracts.soldAt),
		with: { seller: { columns: { name: true, email: true } } },
	});
}

const isUuid = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

/*──────────────── Seller payouts (Vertragsmarkt is the middleman) ────────────────*/

/** Sales of a seller with the status of their payout, newest first. */
export async function listOwnPayouts(userId: string) {
	return getDb().query.sales.findMany({
		where: and(eq(sales.sellerId, userId), eq(sales.status, "paid")),
		orderBy: desc(sales.paidAt),
	});
}

/** Paid sales whose seller share has not been transferred yet, oldest first, with the seller's payout details. */
export async function listPendingPayouts() {
	return getDb().query.sales.findMany({
		where: and(eq(sales.status, "paid"), eq(sales.payoutStatus, "pending")),
		orderBy: sales.paidAt,
		with: {
			contract: { columns: { provider: true, tariff: true } },
			seller: {
				columns: {
					name: true,
					email: true,
					payoutMethod: true,
					payoutHolder: true,
					payoutIban: true,
					payoutPaypalEmail: true,
				},
			},
		},
	});
}

export async function markPayoutPaid(saleId: string) {
	if (!isUuid(saleId)) return;
	await getDb()
		.update(sales)
		.set({ payoutStatus: "paid", paidOutAt: new Date() })
		.where(and(eq(sales.id, saleId), eq(sales.status, "paid"), eq(sales.payoutStatus, "pending")));
	revalidatePath("/admin/auszahlungen");
	revalidatePath("/konto");
}

/*──────────────── Buying ────────────────*/

export class PurchaseError extends Error {}

/**
 * Reserves the contract for the buyer and opens a Stripe Checkout session.
 * The buyer pays the full price to Vertragsmarkt, which later pays the seller the price minus the 5 % fee.
 */
export async function startPurchase(buyer: User, contractId: string, baseUrl: string) {
	const contract = await getMarketContract(contractId);
	if (!contract || contract.status !== "active") {
		throw new PurchaseError("Dieser Vertrag ist nicht mehr verfügbar.");
	}
	if (contract.sellerId === buyer.id) {
		throw new PurchaseError("Du kannst deinen eigenen Vertrag nicht kaufen.");
	}
	const remainingMonths = currentRemainingMonths(contract);
	if (remainingMonths < 1) {
		throw new PurchaseError("Die Laufzeit dieses Vertrags ist abgelaufen.");
	}
	const seller = await getDb().query.users.findFirst({ where: eq(users.id, contract.sellerId) });
	if (!seller || !hasPayoutDetails(seller)) {
		throw new PurchaseError("Der Verkäufer kann gerade keine Zahlungen empfangen. Bitte versuche es später.");
	}

	const db = getDb();
	// The same buyer retrying (e.g. after cancelling checkout): drop their old session first
	if (isReserved(contract) && contract.reservedSessionId) {
		const previous = await db.query.sales.findFirst({
			where: and(eq(sales.checkoutSessionId, contract.reservedSessionId), eq(sales.status, "pending")),
		});
		if (previous?.buyerId === buyer.id) {
			const old = await getStripe()
				.checkout.sessions.expire(contract.reservedSessionId)
				.catch(() => getStripe().checkout.sessions.retrieve(contract.reservedSessionId as string));
			if (old.status === "complete") {
				throw new PurchaseError("Du hast diesen Vertrag bereits bezahlt.");
			}
			await releasePurchase(old);
		}
	}

	const until = new Date(Date.now() + RESERVATION_MINUTES * 60 * 1000);
	// Atomic: only one buyer at a time can hold the reservation
	const [reserved] = await db
		.update(contracts)
		.set({ reservedUntil: until, reservedSessionId: null })
		.where(and(eq(contracts.id, contract.id), eq(contracts.status, "active"), notReserved()))
		.returning();
	if (!reserved) {
		throw new PurchaseError(
			"Gerade kauft jemand anderes diesen Vertrag. Bitte versuche es in 30 Minuten erneut.",
		);
	}

	try {
		const fee = platformFee(contract.price);
		const name = `${contract.provider} ${contract.tariff}`;
		const metadata = { contract_id: contract.id, buyer_id: buyer.id, seller_id: seller.id };
		const session = await getStripe().checkout.sessions.create({
			mode: "payment",
			locale: "de",
			// Only instantly confirmed methods: delayed ones (SEPA) would outlive the reservation
			payment_method_types: ["card"],
			customer_email: buyer.email,
			expires_at: Math.floor(until.getTime() / 1000) - 30,
			line_items: [
				{
					quantity: 1,
					price_data: {
						currency: "eur",
						unit_amount: contract.price,
						product_data: {
							name: `Vertragsübernahme: ${name}`,
							description: `Restlaufzeit ${remainingMonths} Monate · verkauft von ${seller.name}`,
						},
					},
				},
			],
			payment_intent_data: {
				description: `Vertragsübernahme ${name}`,
				metadata,
			},
			metadata,
			custom_text: {
				submit: {
					message:
						"Du zahlst jetzt nur den Kaufpreis an Vertragsmarkt. Die monatliche Grundgebühr und die einmalige Übernahmegebühr zahlst du nach der Übernahme direkt an deinen Anbieter. Nach der Zahlung erhältst du die Daten des Vertrags und die Kontaktdaten des Verkäufers.",
				},
			},
			success_url: `${baseUrl}/marktplatz/kauf?session_id={CHECKOUT_SESSION_ID}`,
			cancel_url: `${baseUrl}/marktplatz/${contract.id}?abgebrochen=1`,
		});

		// Only on this buyer's first attempt, so retrying the checkout cannot flood the seller with mails
		const earlierAttempt = await db.query.sales.findFirst({
			where: and(eq(sales.contractId, contract.id), eq(sales.buyerId, buyer.id)),
		});

		await db.insert(sales).values({
			contractId: contract.id,
			buyerId: buyer.id,
			sellerId: seller.id,
			amount: contract.price,
			fee,
			checkoutSessionId: session.id,
		});
		await db.update(contracts).set({ reservedSessionId: session.id }).where(eq(contracts.id, contract.id));

		if (!session.url) throw new Error("Stripe did not return a checkout URL");
		if (!earlierAttempt) notifyPurchaseStarted(seller, contract);
		return session.url;
	} catch (error) {
		await db
			.update(contracts)
			.set({ reservedUntil: null, reservedSessionId: null })
			.where(and(eq(contracts.id, contract.id), eq(contracts.status, "active")));
		throw error;
	}
}

/**
 * Marks the contract as sold once Stripe confirms the payment.
 * Idempotent: called from the success page and from the webhook.
 */
export async function completePurchase(sessionOrId: string | Stripe.Checkout.Session) {
	const session =
		typeof sessionOrId === "string" ? await getStripe().checkout.sessions.retrieve(sessionOrId) : sessionOrId;
	if (session.mode !== "payment" || !session.metadata?.contract_id || session.payment_status !== "paid") {
		return null;
	}

	const db = getDb();
	const { sale, fresh } = await db.transaction(async (tx) => {
		const [sale] = await tx
			.update(sales)
			.set({
				status: "paid",
				paidAt: new Date(),
				paymentIntentId: typeof session.payment_intent === "string" ? session.payment_intent : null,
			})
			.where(and(eq(sales.checkoutSessionId, session.id), eq(sales.status, "pending")))
			.returning();
		if (!sale) {
			// Already completed earlier
			return {
				sale: await tx.query.sales.findFirst({ where: eq(sales.checkoutSessionId, session.id) }),
				fresh: false,
			};
		}
		await tx
			.update(contracts)
			.set({
				status: "sold",
				buyerId: sale.buyerId,
				soldAt: new Date(),
				reservedUntil: null,
				reservedSessionId: null,
				updatedAt: new Date(),
			})
			.where(eq(contracts.id, sale.contractId));
		revalidatePath("/marktplatz");
		return { sale, fresh: true };
	});
	// Only the call that actually completed the sale notifies, so success page and webhook never double-send
	if (fresh && sale) {
		await notifySellerOfSale(sale).catch((error) => console.error("Seller notification failed:", error));
		await notifyBuyerOfPurchase(sale).catch((error) => console.error("Buyer notification failed:", error));
	}
	return sale ?? null;
}

/** Tells the seller their contract is sold and what to do next: write it over to the buyer. */
async function notifySellerOfSale(sale: Sale) {
	const contract = await getDb().query.contracts.findFirst({
		where: eq(contracts.id, sale.contractId),
		with: { seller: true, buyer: true },
	});
	if (!contract?.seller || !contract.buyer) return;
	const info = transferInfo(contract);
	const name = `${contract.provider} ${contract.tariff}`;

	await sendMail({
		to: contract.seller.email,
		subject: `Dein Vertrag wurde verkauft: ${name}`,
		text: [
			`Hallo ${contract.seller.name},`,
			"",
			`dein Vertrag ${name} (${categoryOf(contract.category).numberLabel} ${contract.contractNumber ?? "–"}) wurde für ${formatEuro(sale.amount)} verkauft.`,
			"",
			"Was jetzt zu tun ist: Bitte schreibe den Vertrag jetzt auf den Käufer um.",
			`Käufer: ${contract.buyer.name} (${contract.buyer.email})`,
			"",
			info
				? info.sellerSteps
				: `Beantrage gemeinsam mit dem Käufer die Vertragsübernahme bei ${contract.provider}.`,
			info ? `${info.transferLabel}: ${info.transferUrl}` : "",
			"",
			`Wir überweisen dir ${formatEuro(sellerPayout(sale.amount))} (Verkaufspreis abzüglich Gebühr) an die hinterlegten Auszahlungsdaten.`,
			`Alle Details findest du in deinem Konto: ${publicUrl}/konto`,
			"",
			"Dein Vertragsmarkt-Team",
		].join("\n"),
	});
}

/** Confirms the purchase to the buyer; contract number and contact details stay behind the login. */
async function notifyBuyerOfPurchase(sale: Sale) {
	const contract = await getDb().query.contracts.findFirst({
		where: eq(contracts.id, sale.contractId),
		with: { buyer: true },
	});
	if (!contract?.buyer) return;
	const name = `${contract.provider} ${contract.tariff}`;

	await sendMail({
		to: contract.buyer.email,
		subject: `Dein Kauf: ${name}`,
		text: [
			`Hallo ${contract.buyer.name},`,
			"",
			`du hast den Vertrag ${name} für ${formatEuro(sale.amount)} erworben. Deine Zahlung ist eingegangen.`,
			"",
			"Der Verkäufer ist informiert. Die Daten des Vertrags, die Kontaktdaten des Verkäufers und die nächsten Schritte findest du hier:",
			`${publicUrl}/konto/kaeufe`,
			"",
			"Dein Vertragsmarkt-Team",
		].join("\n"),
	});
}

/** Frees the contract again when the buyer abandoned checkout. */
export async function releasePurchase(session: Stripe.Checkout.Session) {
	if (!session.metadata?.contract_id) return;
	const db = getDb();
	await db
		.update(sales)
		.set({ status: "expired" })
		.where(and(eq(sales.checkoutSessionId, session.id), eq(sales.status, "pending")));
	await db
		.update(contracts)
		.set({ reservedUntil: null, reservedSessionId: null })
		.where(
			and(
				eq(contracts.id, session.metadata.contract_id),
				eq(contracts.reservedSessionId, session.id),
				eq(contracts.status, "active"),
			),
		);
}

/** Contracts the seller may not edit or delete right now (a buyer is paying). */
export function lockedForSeller(contract: Contract) {
	return contract.status === "sold" || isReserved(contract);
}
