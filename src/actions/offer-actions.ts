"use server";

import { agreements, contracts, getDb, offers, reports, users } from "@/db";
import { publicUrl } from "@/env.mjs";
import { getSession } from "@/lib/auth";
import { getCurrentUser } from "@/lib/current-user";
import { parseEuroToCents } from "@/lib/marketplace-shared";
import { notifyBlocked, notifyReportDecision, notifyReportReceived } from "@/lib/notifications";
import {
	CONDITIONS,
	OFFER_TYPES,
	OFFER_TYPE_KEYS,
	OfferError,
	PAYMENT_METHODS,
	REPORT_REASONS,
	RIGHTS,
	acceptAgreement,
	declineAgreement,
	excludedAreasIn,
	getOwnOffer,
	hasAddress,
	hasTaxData,
	isValidTaxId,
	requestAgreement,
	terminateAgreement,
	withdrawAgreement,
} from "@/lib/offers";
import { deleteImages, imageOwner, isImageKey } from "@/lib/storage";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

export type FormState =
	| { error?: string; fieldErrors?: Record<string, string[] | undefined>; values?: Record<string, string> }
	| undefined;

const MAX_IMAGES = 6;

async function userOrLogin(returnTo: string) {
	const user = await getCurrentUser();
	if (!user) redirect(`/login?next=${encodeURIComponent(returnTo)}`);
	return user;
}

const formValues = (formData: FormData) =>
	Object.fromEntries(
		[...formData.entries()].filter(([k, v]) => typeof v === "string" && !k.startsWith("$")),
	) as Record<string, string>;

const optionalText = (max: number) =>
	z
		.string()
		.trim()
		.max(max, `Höchstens ${max} Zeichen.`)
		.optional()
		.transform((v) => v || null);

const cents = (label: string, min: number, max: number) =>
	z.unknown().transform((v, ctx) => {
		const value = parseEuroToCents(v);
		if (value === null || value < min || value > max) {
			ctx.addIssue({
				code: "custom",
				message: `Bitte gib ${label} zwischen ${min / 100} € und ${max / 100} € an.`,
			});
			return z.NEVER;
		}
		return value;
	});

const intIn = (label: string, min: number, max: number) =>
	z.coerce
		.number({ invalid_type_error: `Bitte gib ${label} an.` })
		.int()
		.min(min, `${label}: mindestens ${min}.`)
		.max(max, `${label}: höchstens ${max}.`);

const baseSchema = z.object({
	type: z.enum(OFFER_TYPE_KEYS, { errorMap: () => ({ message: "Bitte wähle eine Vertragsart." }) }),
	title: z.string().trim().min(3, "Bitte gib einen Titel an.").max(100),
	description: z
		.string()
		.trim()
		.min(20, "Bitte beschreibe den Vertragsgegenstand genauer (mindestens 20 Zeichen).")
		.max(3000),
	city: z.string().trim().min(2, "Bitte gib den Ort an.").max(80),
	handover: optionalText(200),
	priceUnit: z.enum(["einmalig", "monatlich", "taeglich", "keiner"]),
});

/** Validates the fields that depend on the type; returns the database values or field errors. */
function parseOffer(values: Record<string, string>) {
	const base = baseSchema.safeParse(values);
	if (!base.success) return { errors: base.error.flatten().fieldErrors };
	const { type, priceUnit } = base.data;
	const config = OFFER_TYPES[type];
	if (!config.units.includes(priceUnit)) return { errors: { priceUnit: ["Bitte wähle die Abrechnung."] } };

	const paid = priceUnit !== "keiner";
	const extra = z
		.object({
			price: paid ? cents("einen Preis", 100, 10_000_000) : z.any().transform(() => 0),
			paymentMethod: paid
				? z.enum(Object.keys(PAYMENT_METHODS) as [string, ...string[]], {
						errorMap: () => ({ message: "Bitte wähle die Zahlungsweise." }),
					})
				: z.any().transform(() => null),
			minTermMonths:
				priceUnit === "monatlich" ? intIn("Die Mindestlaufzeit", 1, 24) : z.any().transform(() => null),
			noticeWeeks:
				priceUnit === "monatlich"
					? z.coerce.number().refine((n) => n === 2 || n === 4, "Bitte wähle die Kündigungsfrist.")
					: z.any().transform(() => null),
			maxDays:
				priceUnit === "taeglich" || type === "leihe"
					? intIn("Die längste Dauer in Tagen", 1, 90)
					: z.any().transform(() => null),
			deposit: type === "miete" ? cents("eine Kaution", 0, 500_000) : z.any().transform(() => 0),
			condition: config.item
				? z.enum(Object.keys(CONDITIONS) as [string, ...string[]], {
						errorMap: () => ({ message: "Bitte gib den Zustand an." }),
					})
				: z.any().transform(() => null),
			knownDefects: config.item ? optionalText(500) : z.any().transform(() => null),
			exchangeWanted:
				type === "tausch"
					? z.string().trim().min(3, "Bitte gib an, was du dafür haben möchtest.").max(500)
					: z.any().transform(() => null),
			deliveryDays:
				type === "werk" ? intIn("Die Fertigstellung in Tagen", 1, 365) : z.any().transform(() => null),
			rights:
				type === "werk"
					? z.enum(Object.keys(RIGHTS) as [string, ...string[]], {
							errorMap: () => ({ message: "Bitte wähle die Nutzungsrechte." }),
						})
					: z.any().transform(() => null),
		})
		.safeParse({ ...values, deposit: values.deposit || "0" });
	if (!extra.success) return { errors: extra.error.flatten().fieldErrors };
	return { data: { ...base.data, ...extra.data } };
}

function validImages(userId: string, formData: FormData) {
	const keys = formData.getAll("images").filter((k): k is string => isImageKey(k));
	return [...new Set(keys)].filter((k) => imageOwner(k) === userId).slice(0, MAX_IMAGES);
}

export async function saveOfferAction(_state: FormState, formData: FormData): Promise<FormState> {
	const id = String(formData.get("id") ?? "");
	const user = await userOrLogin(id ? `/konto/angebote/${id}` : "/konto/angebote/neu");
	const values = formValues(formData);
	values.images = formData
		.getAll("images")
		.filter((k) => typeof k === "string")
		.join(",");

	const parsed = parseOffer(values);
	if (!parsed.data) return { fieldErrors: parsed.errors, values };
	const data = { ...parsed.data, images: validImages(user.id, formData) };

	const publish = formData.get("intent") === "publish";
	if (publish) {
		const errors: Record<string, string[]> = {};
		const hits = excludedAreasIn(`${data.title} ${data.description} ${data.exchangeWanted ?? ""}`);
		if (hits.length) {
			errors.description = [
				`Das betrifft einen Bereich, den Vertragsmarkt nicht anbietet: ${hits.join(", ")}. Wenn das ein Irrtum ist, schreib uns an info@vertragsmarkt.de.`,
			];
		}
		if (formData.get("private") !== "on") {
			errors.private = ["Bitte bestätige, dass du als Privatperson anbietest."];
		}
		if (formData.get("allowed") !== "on") {
			errors.allowed = ["Bitte bestätige, dass dein Angebot erlaubt ist."];
		}
		if (Object.keys(errors).length) return { fieldErrors: errors, values };
	}

	const db = getDb();
	let offerId = id;
	const declared = formData.get("private") === "on" ? new Date() : null;
	if (id) {
		const existing = await getOwnOffer(user.id, id);
		if (!existing) return { error: "Angebot nicht gefunden.", values };
		if (existing.status === "blocked" || existing.status === "closed") {
			return {
				error: "Dieses Angebot ist vergeben oder gesperrt und kann nicht mehr geändert werden.",
				values,
			};
		}
		await db
			.update(offers)
			.set({ ...data, privateDeclaredAt: declared ?? existing.privateDeclaredAt, updatedAt: new Date() })
			.where(and(eq(offers.id, id), eq(offers.providerId, user.id)));
		await deleteImages(existing.images.filter((k) => !data.images.includes(k)));
	} else {
		const [created] = await db
			.insert(offers)
			.values({ ...data, providerId: user.id, privateDeclaredAt: declared })
			.returning({ id: offers.id });
		if (!created) return { error: "Speichern fehlgeschlagen.", values };
		offerId = created.id;
	}

	if (publish) {
		const needsTax = OFFER_TYPES[data.type].taxReport;
		if (!hasAddress(user) || (needsTax && !hasTaxData(user))) {
			redirect(`/konto/daten?angebot=${offerId}`);
		}
		await db.update(offers).set({ status: "active" }).where(eq(offers.id, offerId));
		revalidatePath("/angebote");
		redirect(`/konto/angebote?online=${offerId}`);
	}
	redirect(`/konto/angebote?gespeichert=${offerId}`);
}

export async function setOfferStatusAction(formData: FormData) {
	const user = await userOrLogin("/konto/angebote");
	const offer = await getOwnOffer(user.id, String(formData.get("id") ?? ""));
	if (!offer) redirect("/konto/angebote");
	if (offer.status === "blocked" || offer.status === "closed") redirect("/konto/angebote?fehler=gesperrt");
	const status = formData.get("status") === "active" ? "active" : "draft";
	if (status === "active") {
		// Same checks as when publishing from the form
		if (!offer.privateDeclaredAt || excludedAreasIn(`${offer.title} ${offer.description}`).length) {
			redirect(`/konto/angebote/${offer.id}`);
		}
		if (!hasAddress(user) || (OFFER_TYPES[offer.type].taxReport && !hasTaxData(user))) {
			redirect(`/konto/daten?angebot=${offer.id}`);
		}
	}
	await getDb()
		.update(offers)
		.set({ status, updatedAt: new Date() })
		.where(and(eq(offers.id, offer.id), eq(offers.providerId, user.id)));
	revalidatePath("/angebote");
	revalidatePath("/konto/angebote");
}

export async function deleteOfferAction(formData: FormData) {
	const user = await userOrLogin("/konto/angebote");
	const offer = await getOwnOffer(user.id, String(formData.get("id") ?? ""));
	if (!offer) redirect("/konto/angebote");
	const used = await getDb().query.agreements.findFirst({ where: eq(agreements.offerId, offer.id) });
	if (used) redirect("/konto/angebote?fehler=angefragt");
	await getDb()
		.delete(offers)
		.where(and(eq(offers.id, offer.id), eq(offers.providerId, user.id)));
	await deleteImages(offer.images);
	revalidatePath("/angebote");
	redirect("/konto/angebote?geloescht=1");
}

/*──────────────── Personal data ────────────────*/

const profileSchema = z.object({
	name: z
		.string()
		.trim()
		.max(100)
		.refine((n) => n.includes(" "), "Bitte gib Vor- und Nachnamen an."),
	street: z.string().trim().min(3, "Bitte gib Straße und Hausnummer an.").max(100),
	postalCode: z
		.string()
		.trim()
		.regex(/^\d{5}$/, "Bitte gib eine deutsche Postleitzahl an."),
	addressCity: z.string().trim().min(2, "Bitte gib den Ort an.").max(80),
	birthDate: z
		.string()
		.optional()
		.transform((v) => v || null)
		.refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), "Ungültiges Datum.")
		.refine((v) => {
			if (!v) return true;
			const adult = new Date(v);
			adult.setFullYear(adult.getFullYear() + 18);
			return adult <= new Date();
		}, "Vertragsmarkt ist erst ab 18 Jahren nutzbar."),
	taxId: z
		.string()
		.optional()
		.transform((v) => v?.replace(/\s/g, "") || null)
		.refine((v) => !v || isValidTaxId(v), "Diese Steuer-ID ist ungültig. Bitte prüfe sie (11 Ziffern)."),
});

export async function saveProfileAction(_state: FormState, formData: FormData): Promise<FormState> {
	const user = await userOrLogin("/konto/daten");
	const values = formValues(formData);
	const parsed = profileSchema.safeParse(values);
	if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors, values };
	await getDb()
		.update(users)
		.set({
			...parsed.data,
			taxId: parsed.data.taxId ?? user.taxId,
			birthDate: parsed.data.birthDate ?? user.birthDate,
		})
		.where(eq(users.id, user.id));

	// Came here from publishing: try again now
	const offerId = values.angebot;
	if (offerId) {
		const offer = await getOwnOffer(user.id, offerId);
		const fresh = await getCurrentUser();
		if (
			offer?.status === "draft" &&
			offer.privateDeclaredAt &&
			fresh &&
			hasAddress(fresh) &&
			(!OFFER_TYPES[offer.type].taxReport || hasTaxData(fresh))
		) {
			await getDb().update(offers).set({ status: "active" }).where(eq(offers.id, offer.id));
			revalidatePath("/angebote");
			redirect(`/konto/angebote?online=${offer.id}`);
		}
		if (offer && fresh && OFFER_TYPES[offer.type].taxReport && !hasTaxData(fresh)) {
			return { error: "Für dieses Angebot brauchen wir auch Geburtsdatum und Steuer-ID.", values };
		}
	}
	const back = values.next;
	if (back?.startsWith("/angebote/")) redirect(back);
	redirect("/konto/daten?gespeichert=1");
}

/*──────────────── Requests and contracts ────────────────*/

export async function requestAction(_state: FormState, formData: FormData): Promise<FormState> {
	const offerId = String(formData.get("offerId") ?? "");
	const user = await userOrLogin(`/angebote/${offerId}`);
	const values = formValues(formData);
	if (formData.get("adult") !== "on" || formData.get("accept") !== "on") {
		return { error: "Bitte bestätige beide Punkte unten.", values };
	}
	let id: string;
	try {
		id = (
			await requestAgreement(user, offerId, {
				startDate: values.startDate,
				endDate: values.endDate,
				customerItem: values.customerItem,
				message: values.message,
			})
		).id;
	} catch (error) {
		if (error instanceof OfferError) return { error: error.message, values };
		throw error;
	}
	redirect(`/konto/abschluesse/${id}?angefragt=1`);
}

async function agreementStep(
	formData: FormData,
	step: (
		user: NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>,
		id: string,
	) => Promise<string | null | undefined>,
) {
	const id = String(formData.get("id") ?? "");
	const user = await userOrLogin(`/konto/abschluesse/${id}`);
	let target: string | null | undefined;
	try {
		target = await step(user, id);
	} catch (error) {
		if (error instanceof OfferError)
			redirect(`/konto/abschluesse/${id}?fehler=${encodeURIComponent(error.message)}`);
		throw error;
	}
	redirect(target ?? `/konto/abschluesse/${id}`);
}

export async function acceptAction(formData: FormData) {
	await agreementStep(formData, (user, id) => acceptAgreement(user, id, formData.get("waiver") === "on"));
}

export async function declineAction(formData: FormData) {
	await agreementStep(formData, async (user, id) => {
		await declineAgreement(user, id);
		return null;
	});
}

export async function withdrawAction(formData: FormData) {
	await agreementStep(formData, async (user, id) => {
		await withdrawAgreement(user, id);
		return null;
	});
}

export async function terminateAction(formData: FormData) {
	await agreementStep(formData, async (user, id) => {
		if (formData.get("confirm") !== "on") throw new OfferError("Bitte bestätige die Kündigung.");
		await terminateAgreement(user, id);
		return null;
	});
}

/*──────────────── Reports (Art. 16 DSA) and moderation ────────────────*/

const reportSchema = z.object({
	targetType: z.enum(["angebot", "vertrag"]),
	targetId: z.string().uuid(),
	reason: z.enum(Object.keys(REPORT_REASONS) as [string, ...string[]]),
	explanation: z.string().trim().min(10, "Bitte begründe deine Meldung (mindestens 10 Zeichen).").max(3000),
	reporterName: z.string().trim().min(2, "Bitte gib deinen Namen an.").max(100),
	reporterEmail: z.string().trim().toLowerCase().email("Bitte gib eine gültige E-Mail-Adresse an."),
	goodFaith: z.literal("on", {
		errorMap: () => ({ message: "Bitte bestätige die Richtigkeit deiner Angaben." }),
	}),
});

const lastReport = new Map<string, number>();

export type ReportState = (FormState & { sent?: boolean }) | undefined;

export async function reportAction(_state: ReportState, formData: FormData): Promise<ReportState> {
	const values = formValues(formData);
	const parsed = reportSchema.safeParse(values);
	if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors, values };
	const r = parsed.data;
	if (Date.now() - (lastReport.get(r.reporterEmail) ?? 0) < 30_000) {
		return { error: "Bitte warte kurz, bevor du eine weitere Meldung sendest.", values };
	}
	lastReport.set(r.reporterEmail, Date.now());
	const session = await getSession();
	await getDb()
		.insert(reports)
		.values({
			targetType: r.targetType,
			targetId: r.targetId,
			reason: r.reason,
			explanation: r.explanation,
			reporterName: r.reporterName,
			reporterEmail: r.reporterEmail,
			reporterId: session?.user.role === "user" ? session.user.id : null,
		});
	const url = `${publicUrl}/${r.targetType === "angebot" ? "angebote" : "marktplatz"}/${r.targetId}`;
	notifyReportReceived({ name: r.reporterName, email: r.reporterEmail }, url);
	return { sent: true };
}

async function requireAdmin() {
	if ((await getSession())?.user.role !== "admin") redirect("/login?next=/admin/meldungen");
}

/** Blocks or keeps a reported listing, with the reasons sent to owner and reporter. */
export async function decideReportAction(formData: FormData) {
	await requireAdmin();
	const id = String(formData.get("id") ?? "");
	const block = formData.get("decision") === "block";
	const reason = String(formData.get("reason") ?? "").trim();
	if (reason.length < 10) redirect("/admin/meldungen?fehler=begruendung");

	const db = getDb();
	const report = await db.query.reports.findFirst({ where: eq(reports.id, id) });
	if (!report || report.status !== "open") redirect("/admin/meldungen");
	if (block) await blockTarget(report.targetType, report.targetId, reason, true);
	await db
		.update(reports)
		.set({ status: block ? "blocked" : "rejected", decision: reason, decidedAt: new Date() })
		.where(eq(reports.id, id));
	const url = `${publicUrl}/${report.targetType === "angebot" ? "angebote" : "marktplatz"}/${report.targetId}`;
	notifyReportDecision({ name: report.reporterName, email: report.reporterEmail }, url, block, reason);
	revalidatePath("/admin/meldungen");
	redirect("/admin/meldungen");
}

async function blockTarget(targetType: string, targetId: string, reason: string, fromReport: boolean) {
	const db = getDb();
	if (targetType === "angebot") {
		const [offer] = await db
			.update(offers)
			.set({ status: "blocked", blockedReason: reason, updatedAt: new Date() })
			.where(eq(offers.id, targetId))
			.returning();
		const owner = offer && (await db.query.users.findFirst({ where: eq(users.id, offer.providerId) }));
		if (offer && owner) notifyBlocked(owner, offer.title, reason, fromReport);
		revalidatePath("/angebote");
	} else {
		const [contract] = await db
			.update(contracts)
			.set({ status: "draft", blockedReason: reason, updatedAt: new Date() })
			.where(and(eq(contracts.id, targetId), eq(contracts.status, "active")))
			.returning();
		const owner = contract && (await db.query.users.findFirst({ where: eq(users.id, contract.sellerId) }));
		if (contract && owner)
			notifyBlocked(owner, `${contract.provider} ${contract.tariff}`, reason, fromReport);
		revalidatePath("/marktplatz");
	}
}

export async function unblockAction(formData: FormData) {
	await requireAdmin();
	const targetType = String(formData.get("targetType"));
	const targetId = String(formData.get("targetId"));
	if (targetType === "angebot") {
		await getDb()
			.update(offers)
			.set({ status: "draft", blockedReason: null })
			.where(and(eq(offers.id, targetId), eq(offers.status, "blocked")));
	} else {
		await getDb().update(contracts).set({ blockedReason: null }).where(eq(contracts.id, targetId));
	}
	revalidatePath("/admin/meldungen");
	redirect("/admin/meldungen");
}
