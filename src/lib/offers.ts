import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { type Agreement, type Offer, type User, agreements, getDb, offers, users } from "@/db";
import { publicUrl } from "@/env.mjs";
import { getStripe } from "@/lib/monthly-payment";
import { and, desc, eq, ilike, inArray, ne, or } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import type Stripe from "stripe";
import { type Party, TEMPLATE_VERSION, renderDocument, renderTerms } from "./contract-templates";
import {
	notifyAgreementConcluded,
	notifyAgreementDeclined,
	notifyAgreementRequested,
	notifyAgreementTerminated,
} from "./notifications";
import {
	OFFER_TYPES,
	type OfferType,
	REQUEST_DAYS,
	contractValue,
	daysBetween,
	hasAddress,
	offerFee,
	terminationDate,
	todayIso,
} from "./offers-shared";

export * from "./offers-shared";

export class OfferError extends Error {}

const isUuid = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
const escapeLike = (value: string) => value.replace(/[\\%_]/g, "\\$&");

export const requestDeadline = (a: Pick<Agreement, "requestedAt">) =>
	new Date(a.requestedAt.getTime() + REQUEST_DAYS * 24 * 60 * 60 * 1000);

/** A request the provider did not answer in time has lapsed (§ 148 BGB). */
export const isExpired = (a: Pick<Agreement, "status" | "requestedAt">) =>
	a.status === "requested" && requestDeadline(a).getTime() < Date.now();

/*──────────────── Queries ────────────────*/

export type OfferSort = "neu" | "preis-auf" | "preis-ab";

export async function listOffers({
	type,
	q,
	sort = "neu",
}: { type?: OfferType; q?: string; sort?: OfferSort }) {
	const term = q?.trim().slice(0, 80);
	const list = await getDb()
		.select()
		.from(offers)
		.where(
			and(
				eq(offers.status, "active"),
				type ? eq(offers.type, type) : undefined,
				term
					? or(
							ilike(offers.title, `%${escapeLike(term)}%`),
							ilike(offers.description, `%${escapeLike(term)}%`),
							ilike(offers.city, `%${escapeLike(term)}%`),
						)
					: undefined,
			),
		)
		.orderBy(desc(offers.createdAt))
		.limit(200);
	if (sort === "preis-auf") list.sort((a, b) => a.price - b.price);
	if (sort === "preis-ab") list.sort((a, b) => b.price - a.price);
	return list;
}

export async function getOffer(id: string) {
	if (!isUuid(id)) return null;
	return (
		(await getDb().query.offers.findFirst({
			where: eq(offers.id, id),
			with: { provider: { columns: { id: true, name: true } } },
		})) ?? null
	);
}

export async function getOwnOffer(userId: string, id: string) {
	if (!isUuid(id)) return null;
	return (
		(await getDb().query.offers.findFirst({
			where: and(eq(offers.id, id), eq(offers.providerId, userId)),
		})) ?? null
	);
}

export async function listOwnOffers(userId: string) {
	return getDb().query.offers.findMany({
		where: eq(offers.providerId, userId),
		orderBy: desc(offers.updatedAt),
		with: { agreements: { columns: { status: true, requestedAt: true } } },
	});
}

const partyColumns = { id: true, name: true, email: true } as const;

/** Requests and contracts of a user, as provider and as customer. */
export async function listAgreements(userId: string) {
	return getDb().query.agreements.findMany({
		where: or(eq(agreements.providerId, userId), eq(agreements.customerId, userId)),
		orderBy: desc(agreements.requestedAt),
		with: {
			offer: { columns: { title: true, type: true } },
			provider: { columns: partyColumns },
			customer: { columns: partyColumns },
		},
	});
}

export async function getAgreement(userId: string, id: string) {
	if (!isUuid(id)) return null;
	const agreement = await getDb().query.agreements.findFirst({
		where: and(
			eq(agreements.id, id),
			or(eq(agreements.providerId, userId), eq(agreements.customerId, userId)),
		),
		with: { offer: true, provider: { columns: partyColumns }, customer: { columns: partyColumns } },
	});
	return agreement ?? null;
}

/*──────────────── Request ────────────────*/

export type RequestInput = {
	startDate?: string;
	endDate?: string;
	customerItem?: string;
	message?: string;
};

const newNumber = () => {
	const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
	const code = [...randomBytes(6)].map((b) => alphabet[b % alphabet.length]).join("");
	return `VM-${new Date().getFullYear()}-${code}`;
};

/** Checks the request against the offer and returns the period and value it results in. */
export function requestTerms(offer: Offer, input: RequestInput) {
	const today = todayIso();
	const needsPeriod = offer.type === "leihe" || (offer.type === "miete" && offer.priceUnit === "taeglich");
	const startDate = input.startDate || null;
	const endDate = needsPeriod ? input.endDate || null : null;
	if (startDate && startDate < today)
		throw new OfferError("Der Beginn darf nicht in der Vergangenheit liegen.");
	let days: number | undefined;
	if (needsPeriod) {
		if (!startDate || !endDate) throw new OfferError("Bitte gib Beginn und Ende an.");
		days = daysBetween(startDate, endDate);
		if (days < 1) throw new OfferError("Das Ende muss nach dem Beginn liegen.");
		if (offer.maxDays && days > offer.maxDays) {
			throw new OfferError(`Höchstens ${offer.maxDays} Tage sind möglich.`);
		}
	}
	if (offer.type === "tausch" && !input.customerItem?.trim()) {
		throw new OfferError("Bitte beschreibe, was du zum Tausch anbietest.");
	}
	const value = contractValue(offer, days);
	return { startDate, endDate, days, value, fee: offerFee(value) };
}

/** Preview of the terms for the request form; also used to fix them when the request is sent. */
export function previewTerms(offer: Offer, providerName: string, customerName: string, input: RequestInput) {
	const { startDate, endDate, days } = requestTerms(offer, input);
	return renderTerms(offer, {
		providerName,
		customerName,
		startDate,
		endDate,
		days,
		customerItem: input.customerItem?.trim() || null,
	});
}

export async function requestAgreement(customer: User, offerId: string, input: RequestInput) {
	const offer = await getOffer(offerId);
	if (!offer || offer.status !== "active") throw new OfferError("Dieses Angebot ist nicht mehr verfügbar.");
	if (offer.providerId === customer.id)
		throw new OfferError("Du kannst dein eigenes Angebot nicht anfragen.");
	if (!hasAddress(customer))
		throw new OfferError("Bitte hinterlege zuerst deinen vollständigen Namen und deine Anschrift.");

	const db = getDb();
	const open = await db.query.agreements.findMany({
		where: and(
			eq(agreements.offerId, offer.id),
			eq(agreements.customerId, customer.id),
			inArray(agreements.status, ["requested", "awaiting_fee"]),
		),
	});
	if (open.some((a) => !isExpired(a))) throw new OfferError("Du hast dieses Angebot bereits angefragt.");

	const { startDate, endDate, value, fee } = requestTerms(offer, input);
	const terms = previewTerms(offer, offer.provider.name, customer.name, input);
	const [agreement] = await db
		.insert(agreements)
		.values({
			number: newNumber(),
			offerId: offer.id,
			providerId: offer.providerId,
			customerId: customer.id,
			message: input.message?.trim().slice(0, 1000) || null,
			customerItem: input.customerItem?.trim().slice(0, 1000) || null,
			startDate,
			endDate,
			terms,
			templateVersion: TEMPLATE_VERSION,
			value,
			fee,
		})
		.returning();
	if (!agreement) throw new OfferError("Die Anfrage konnte nicht gespeichert werden.");

	const provider = await db.query.users.findFirst({ where: eq(users.id, offer.providerId) });
	if (provider) notifyAgreementRequested(provider, customer.name, offer.title, agreement.id);
	revalidatePath("/konto/abschluesse");
	return agreement;
}

/*──────────────── Accept, fee, conclude ────────────────*/

async function loadForUpdate(id: string) {
	const db = getDb();
	const agreement = await db.query.agreements.findFirst({
		where: eq(agreements.id, id),
		with: { offer: true, provider: true, customer: true },
	});
	return agreement ?? null;
}

const toParty = (u: User): Party => ({
	name: u.name,
	street: u.street ?? "",
	postalCode: u.postalCode ?? "",
	city: u.addressCity ?? "",
	email: u.email,
});

/** Fixes the document and closes the offer. Idempotent: only one call concludes. */
async function conclude(id: string) {
	const a = await loadForUpdate(id);
	if (!a) return null;
	const concludedAt = new Date();
	const document = renderDocument({
		number: a.number,
		type: a.offer.type,
		provider: toParty(a.provider),
		customer: toParty(a.customer),
		terms: a.terms,
		requestedAt: a.requestedAt,
		concludedAt,
	});
	const db = getDb();
	const [done] = await db
		.update(agreements)
		.set({
			status: "concluded",
			concludedAt,
			respondedAt: a.respondedAt ?? concludedAt,
			document,
			documentHash: createHash("sha256").update(document).digest("hex"),
		})
		.where(and(eq(agreements.id, id), inArray(agreements.status, ["requested", "awaiting_fee"])))
		.returning();
	if (!done) return null;

	if (!OFFER_TYPES[a.offer.type].repeatable) {
		await db
			.update(offers)
			.set({ status: "closed", updatedAt: new Date() })
			.where(and(eq(offers.id, a.offerId), eq(offers.status, "active")));
		// The item is gone: the other requests for it cannot be accepted any more
		const others = await db
			.update(agreements)
			.set({ status: "declined", respondedAt: new Date() })
			.where(
				and(
					eq(agreements.offerId, a.offerId),
					ne(agreements.id, id),
					inArray(agreements.status, ["requested", "awaiting_fee"]),
				),
			)
			.returning({ customerId: agreements.customerId });
		for (const other of others) {
			const customer = await db.query.users.findFirst({ where: eq(users.id, other.customerId) });
			if (customer)
				notifyAgreementDeclined(customer, a.offer.title, "Das Angebot wurde an jemand anderen vergeben.");
		}
	}
	notifyAgreementConcluded(a.provider, a.customer, done);
	revalidatePath("/angebote");
	revalidatePath("/konto/abschluesse");
	return done;
}

/**
 * The provider accepts. Free contracts are concluded at once; otherwise the provider pays the fee in
 * Stripe Checkout first and the contract is concluded with the payment. Returns the checkout URL.
 */
export async function acceptAgreement(provider: User, id: string, waiver: boolean) {
	const a = await loadForUpdate(id);
	if (!a || a.providerId !== provider.id) throw new OfferError("Anfrage nicht gefunden.");
	if (a.status === "awaiting_fee" && a.feeSessionId) {
		// Paying again after closing the checkout tab: reuse the open session if it still works
		const session = await getStripe().checkout.sessions.retrieve(a.feeSessionId);
		if (session.status === "complete") {
			await completeFee(session);
			return null;
		}
		if (session.status === "open" && session.url) return session.url;
	} else if (a.status !== "requested") {
		throw new OfferError("Diese Anfrage kann nicht mehr angenommen werden.");
	}
	if (isExpired(a)) throw new OfferError("Die Anfrage ist abgelaufen.");
	if (a.offer.status === "blocked") throw new OfferError("Dieses Angebot ist gesperrt.");
	if (!hasAddress(provider)) throw new OfferError("Bitte hinterlege zuerst deine Anschrift.");

	if (a.fee === 0) {
		await conclude(a.id);
		return null;
	}
	if (!waiver) {
		throw new OfferError("Bitte bestätige, dass Vertragsmarkt sofort tätig werden soll.");
	}

	const now = Date.now();
	const deadline = requestDeadline(a).getTime();
	if (deadline - now < 31 * 60 * 1000) {
		throw new OfferError(
			"Die Anfrage läuft in weniger als 30 Minuten ab und kann nicht mehr angenommen werden.",
		);
	}
	const expiresAt = Math.min(deadline, now + 60 * 60 * 1000);
	const session = await getStripe().checkout.sessions.create({
		mode: "payment",
		locale: "de",
		payment_method_types: ["card"],
		customer_email: provider.email,
		expires_at: Math.floor(expiresAt / 1000),
		line_items: [
			{
				quantity: 1,
				price_data: {
					currency: "eur",
					unit_amount: a.fee,
					product_data: {
						name: `Vertragsmarkt-Gebühr ${a.number}`,
						description: `${OFFER_TYPES[a.offer.type].contract}: ${a.offer.title}`,
					},
				},
			},
		],
		payment_intent_data: {
			description: `Vertragsmarkt-Gebühr ${a.number}`,
			metadata: { agreement_id: a.id },
		},
		metadata: { agreement_id: a.id },
		custom_text: {
			submit: {
				message:
					"Mit der Zahlung nimmst du die Anfrage an, der Vertrag ist damit geschlossen. Die Gebühr zahlst du an Vertragsmarkt, das Entgelt aus dem Vertrag erhältst du direkt von deinem Vertragspartner.",
			},
		},
		success_url: `${publicUrl}/konto/abschluesse/${a.id}?session_id={CHECKOUT_SESSION_ID}`,
		cancel_url: `${publicUrl}/konto/abschluesse/${a.id}?abgebrochen=1`,
	});
	await getDb()
		.update(agreements)
		.set({
			status: "awaiting_fee",
			feeSessionId: session.id,
			feeWaiverAt: new Date(),
			respondedAt: new Date(),
		})
		.where(and(eq(agreements.id, a.id), eq(agreements.status, a.status)));
	if (!session.url) throw new Error("Stripe did not return a checkout URL");
	return session.url;
}

/** Called from the success page and the webhook once the fee is paid. Idempotent. */
export async function completeFee(sessionOrId: string | Stripe.Checkout.Session) {
	const session =
		typeof sessionOrId === "string" ? await getStripe().checkout.sessions.retrieve(sessionOrId) : sessionOrId;
	const id = session.metadata?.agreement_id;
	if (!id || session.payment_status !== "paid") return null;
	await getDb()
		.update(agreements)
		.set({ feePaidAt: new Date() })
		.where(and(eq(agreements.id, id), eq(agreements.feeSessionId, session.id)));
	return conclude(id);
}

/** The provider closed or let the fee checkout expire: the request is open again. */
export async function releaseFee(session: Stripe.Checkout.Session) {
	const id = session.metadata?.agreement_id;
	if (!id) return;
	await getDb()
		.update(agreements)
		.set({ status: "requested", feeSessionId: null })
		.where(
			and(
				eq(agreements.id, id),
				eq(agreements.feeSessionId, session.id),
				eq(agreements.status, "awaiting_fee"),
			),
		);
}

/** Ends an open fee checkout; returns true when it had already been paid. */
async function cancelFeeCheckout(a: Agreement) {
	if (a.status !== "awaiting_fee" || !a.feeSessionId) return false;
	const session = await getStripe()
		.checkout.sessions.expire(a.feeSessionId)
		.catch(() => getStripe().checkout.sessions.retrieve(a.feeSessionId as string));
	if (session.status === "complete") {
		await completeFee(session);
		return true;
	}
	await releaseFee(session);
	return false;
}

export async function declineAgreement(provider: User, id: string) {
	const a = await loadForUpdate(id);
	if (!a || a.providerId !== provider.id || !["requested", "awaiting_fee"].includes(a.status)) {
		throw new OfferError("Diese Anfrage kann nicht mehr abgelehnt werden.");
	}
	if (await cancelFeeCheckout(a))
		throw new OfferError("Die Gebühr ist bereits bezahlt, der Vertrag ist geschlossen.");
	await getDb()
		.update(agreements)
		.set({ status: "declined", respondedAt: new Date() })
		.where(and(eq(agreements.id, id), eq(agreements.status, "requested")));
	notifyAgreementDeclined(a.customer, a.offer.title, "Der Anbieter hat deine Anfrage abgelehnt.");
	revalidatePath("/konto/abschluesse");
}

/** The customer reserved the right to withdraw the request until it is accepted. */
export async function withdrawAgreement(customer: User, id: string) {
	const a = await loadForUpdate(id);
	if (!a || a.customerId !== customer.id || !["requested", "awaiting_fee"].includes(a.status)) {
		throw new OfferError("Diese Anfrage kann nicht mehr zurückgezogen werden.");
	}
	if (await cancelFeeCheckout(a))
		throw new OfferError("Der Anbieter hat bereits angenommen, der Vertrag ist geschlossen.");
	await getDb()
		.update(agreements)
		.set({ status: "withdrawn", respondedAt: new Date() })
		.where(and(eq(agreements.id, id), eq(agreements.status, "requested")));
	revalidatePath("/konto/abschluesse");
}

/** Ordinary notice of a monthly contract, by either party. */
export async function terminateAgreement(user: User, id: string) {
	const a = await loadForUpdate(id);
	if (!a || (a.providerId !== user.id && a.customerId !== user.id))
		throw new OfferError("Vertrag nicht gefunden.");
	if (a.status !== "concluded" || a.offer.priceUnit !== "monatlich" || a.terminatedAt) {
		throw new OfferError("Dieser Vertrag kann hier nicht gekündigt werden.");
	}
	const start =
		a.startDate ?? a.concludedAt?.toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }) ?? todayIso();
	const effective = terminationDate(start, a.offer.minTermMonths ?? 1, a.offer.noticeWeeks ?? 4);
	const [done] = await getDb()
		.update(agreements)
		.set({ terminatedAt: new Date(), terminatedBy: user.id, terminationEffective: effective })
		.where(and(eq(agreements.id, id), eq(agreements.status, "concluded")))
		.returning();
	if (done)
		notifyAgreementTerminated(
			a.provider,
			a.customer,
			done,
			user.id === a.providerId ? "provider" : "customer",
		);
	revalidatePath("/konto/abschluesse");
	return effective;
}
