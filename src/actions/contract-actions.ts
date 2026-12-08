"use server";

import { contracts, getDb, users } from "@/db";
import { publicUrl } from "@/env.mjs";
import { getSession } from "@/lib/auth";
import { getCurrentUser } from "@/lib/current-user";
import {
	CATEGORY_KEYS,
	MAX_IMAGES,
	MIN_PRICE_CENTS,
	PurchaseError,
	getOwnContract,
	hasPayoutDetails,
	isValidIban,
	lockedForSeller,
	markPayoutPaid,
	normalizeIban,
	parseEuroToCents,
	publishErrors,
	startPurchase,
} from "@/lib/marketplace";
import { notifyContractOnline } from "@/lib/notifications";
import { deleteImages, imageOwner, isImageKey } from "@/lib/storage";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

export type ContractFormState =
	| { error?: string; fieldErrors?: Record<string, string[] | undefined>; values?: Record<string, string> }
	| undefined;

const euro = (label: string, min: number, max: number) =>
	z.unknown().transform((v, ctx) => {
		const cents = parseEuroToCents(v);
		if (cents === null || cents < min || cents > max) {
			ctx.addIssue({
				code: "custom",
				message: `Bitte gib ${label} zwischen ${min / 100} € und ${max / 100} € an (z. B. 49,99).`,
			});
			return z.NEVER;
		}
		return cents;
	});

const contractSchema = z
	.object({
		category: z.enum(CATEGORY_KEYS, { errorMap: () => ({ message: "Bitte wähle eine Kategorie." }) }),
		provider: z.string().trim().min(2, "Bitte gib den Anbieter an.").max(80),
		tariff: z.string().trim().min(2, "Bitte gib den Namen des Vertrags an.").max(120),
		city: z.string().trim().max(80).optional(),
		monthlyFee: euro("die monatlichen Kosten", 0, 50_000),
		remainingMonths: z.coerce
			.number({ invalid_type_error: "Bitte gib die Restlaufzeit in Monaten an." })
			.int("Bitte gib ganze Monate an.")
			.min(1, "Die Restlaufzeit muss mindestens 1 Monat betragen.")
			.max(48, "Die Restlaufzeit darf höchstens 48 Monate betragen."),
		dataVolume: z.string().trim().max(60).optional(),
		description: z.string().trim().max(5000).optional(),
		price: euro("einen Verkaufspreis", MIN_PRICE_CENTS, 1_000_000),
		contractNumber: z.string().trim().max(30).optional(),
	})
	.superRefine((data, ctx) => {
		if (data.category === "mobilfunk") {
			if (data.contractNumber && !/^[0-9+()/\s-]*$/.test(data.contractNumber)) {
				ctx.addIssue({
					code: "custom",
					path: ["contractNumber"],
					message: "Bitte gib nur die Rufnummer an, z. B. 0177 1234567.",
				});
			}
		} else if (data.contractNumber && !/^[\p{L}0-9 ./()-]*$/u.test(data.contractNumber)) {
			ctx.addIssue({
				code: "custom",
				path: ["contractNumber"],
				message: "Bitte gib nur Buchstaben, Ziffern und die Zeichen . / - an.",
			});
		}
	});

/** The uploaded images the seller keeps: only their own uploads, no duplicates, at most MAX_IMAGES. */
function validImages(userId: string, formData: FormData) {
	const keys = formData.getAll("images").filter((k): k is string => typeof k === "string" && isImageKey(k));
	return [...new Set(keys)].filter((k) => imageOwner(k) === userId).slice(0, MAX_IMAGES);
}

async function currentUserOrLogin(returnTo: string) {
	const user = await getCurrentUser();
	if (!user) redirect(`/login?next=${encodeURIComponent(returnTo)}`);
	return user;
}

export async function saveContractAction(
	_state: ContractFormState,
	formData: FormData,
): Promise<ContractFormState> {
	const id = formData.get("id");
	const user = await currentUserOrLogin(
		typeof id === "string" ? `/konto/vertraege/${id}` : "/konto/vertraege/neu",
	);
	const values = Object.fromEntries(
		[...formData.entries()].filter(([k, v]) => typeof v === "string" && !k.startsWith("$")),
	) as Record<string, string>;
	// FormData has one entry per image; keep them all so the form can show them again after an error
	values.images = formData
		.getAll("images")
		.filter((k) => typeof k === "string")
		.join(",");

	const parsed = contractSchema.safeParse(values);
	if (!parsed.success) {
		return { fieldErrors: parsed.error.flatten().fieldErrors, values };
	}
	const wantsPublish = formData.get("intent") === "publish";
	const committed = formData.get("commitment") === "on";
	if (wantsPublish) {
		const missing = publishErrors(parsed.data, committed);
		if (Object.keys(missing).length > 0) return { fieldErrors: missing, values };
	}
	const data = {
		...parsed.data,
		dataVolume: parsed.data.dataVolume || null,
		description: parsed.data.description ?? "",
		contractNumber: parsed.data.contractNumber || null,
		city: parsed.data.city || null,
		images: validImages(user.id, formData),
		// Showing the number only matters for mobile numbers (special numbers can be worth more)
		showContractNumber: parsed.data.category === "mobilfunk" && formData.get("showNumber") === "on",
		// The seller enters today's remaining term, from here on it counts down by itself
		remainingMonthsSetAt: new Date(),
	};
	const canPublish = wantsPublish && hasPayoutDetails(user);

	const db = getDb();
	let contractId: string;
	let wasOnline = false;
	if (typeof id === "string" && id) {
		const existing = await getOwnContract(user.id, id);
		if (!existing) return { error: "Vertrag nicht gefunden.", values };
		if (existing.blockedReason && wantsPublish) {
			return {
				error: "Dieser Vertrag wurde von Vertragsmarkt gesperrt und kann nicht veröffentlicht werden.",
				values,
			};
		}
		if (lockedForSeller(existing)) {
			return {
				error: "Dieser Vertrag wird gerade gekauft oder ist verkauft und kann nicht geändert werden.",
				values,
			};
		}
		await db
			.update(contracts)
			.set({
				...data,
				transferCommitmentAt: committed ? (existing.transferCommitmentAt ?? new Date()) : null,
				updatedAt: new Date(),
				...(wantsPublish && { status: canPublish ? "active" : "draft" }),
			})
			.where(and(eq(contracts.id, existing.id), eq(contracts.sellerId, user.id)));
		// Images the seller removed are no longer needed in the bucket
		await deleteImages(existing.images.filter((key) => !data.images.includes(key)));
		contractId = existing.id;
		wasOnline = existing.status === "active";
	} else {
		const [created] = await db
			.insert(contracts)
			.values({
				...data,
				sellerId: user.id,
				transferCommitmentAt: committed ? new Date() : null,
				status: canPublish ? "active" : "draft",
			})
			.returning({ id: contracts.id });
		if (!created) return { error: "Speichern fehlgeschlagen.", values };
		contractId = created.id;
	}

	if (canPublish && !wasOnline) notifyContractOnline(user, { ...data, id: contractId });
	revalidatePath("/marktplatz");
	revalidatePath("/konto");
	if (wantsPublish && !canPublish) {
		redirect(`/konto/auszahlung?vertrag=${contractId}`);
	}
	redirect(`/konto?gespeichert=${contractId}`);
}

export async function setContractStatusAction(formData: FormData) {
	const user = await currentUserOrLogin("/konto");
	const id = String(formData.get("id") ?? "");
	const status = formData.get("status");
	if (status !== "active" && status !== "draft") throw new Error("Invalid status");

	const contract = await getOwnContract(user.id, id);
	if (!contract || lockedForSeller(contract) || (status === "active" && contract.blockedReason)) {
		redirect("/konto?fehler=gesperrt");
	}
	if (
		status === "active" &&
		Object.keys(publishErrors(contract, !!contract.transferCommitmentAt)).length > 0
	) {
		redirect(`/konto/vertraege/${contract.id}?fehler=pflichtangaben`);
	}
	if (status === "active" && !hasPayoutDetails(user)) {
		redirect(`/konto/auszahlung?vertrag=${contract.id}`);
	}
	await getDb()
		.update(contracts)
		.set({ status, updatedAt: new Date() })
		.where(and(eq(contracts.id, contract.id), eq(contracts.sellerId, user.id)));
	if (status === "active" && contract.status !== "active") notifyContractOnline(user, contract);
	revalidatePath("/marktplatz");
	revalidatePath("/konto");
}

export async function deleteContractAction(formData: FormData) {
	const user = await currentUserOrLogin("/konto");
	const contract = await getOwnContract(user.id, String(formData.get("id") ?? ""));
	if (!contract || lockedForSeller(contract)) {
		redirect("/konto?fehler=gesperrt");
	}
	await getDb()
		.delete(contracts)
		.where(and(eq(contracts.id, contract.id), eq(contracts.sellerId, user.id)));
	await deleteImages(contract.images);
	revalidatePath("/marktplatz");
	revalidatePath("/konto");
	redirect("/konto?geloescht=1");
}

export type PayoutFormState =
	| { error?: string; fieldErrors?: Record<string, string[] | undefined>; values?: Record<string, string> }
	| undefined;

const payoutSchema = z.discriminatedUnion("method", [
	z.object({
		method: z.literal("iban"),
		holder: z.string().trim().min(3, "Bitte gib den Namen des Kontoinhabers an.").max(120),
		iban: z
			.string()
			.refine(isValidIban, "Diese IBAN ist ungültig. Bitte prüfe deine Eingabe.")
			.transform(normalizeIban),
	}),
	z.object({
		method: z.literal("paypal"),
		paypalEmail: z
			.string()
			.trim()
			.toLowerCase()
			.email("Bitte gib die E-Mail-Adresse deines PayPal-Kontos an."),
	}),
]);

/** Saves where Vertragsmarkt should send the seller's share, and publishes a waiting draft. */
export async function savePayoutAction(
	_state: PayoutFormState,
	formData: FormData,
): Promise<PayoutFormState> {
	const user = await currentUserOrLogin("/konto/auszahlung");
	const values = Object.fromEntries(
		[...formData.entries()].filter(([k, v]) => typeof v === "string" && !k.startsWith("$")),
	) as Record<string, string>;

	const parsed = payoutSchema.safeParse(values);
	if (!parsed.success) {
		return { fieldErrors: parsed.error.flatten().fieldErrors, values };
	}
	const data = parsed.data;
	await getDb()
		.update(users)
		.set(
			data.method === "iban"
				? { payoutMethod: "iban", payoutHolder: data.holder, payoutIban: data.iban, payoutPaypalEmail: null }
				: {
						payoutMethod: "paypal",
						payoutPaypalEmail: data.paypalEmail,
						payoutHolder: null,
						payoutIban: null,
					},
		)
		.where(eq(users.id, user.id));

	// The seller came here from "Speichern & veröffentlichen": put that contract online now
	const contractId = values.vertrag;
	if (contractId) {
		const contract = await getOwnContract(user.id, contractId);
		if (
			contract?.status === "draft" &&
			!contract.blockedReason &&
			Object.keys(publishErrors(contract, !!contract.transferCommitmentAt)).length === 0
		) {
			await getDb()
				.update(contracts)
				.set({ status: "active", updatedAt: new Date() })
				.where(and(eq(contracts.id, contract.id), eq(contracts.sellerId, user.id)));
			notifyContractOnline(user, contract);
			revalidatePath("/marktplatz");
			revalidatePath("/konto");
			redirect(`/konto?gespeichert=${contract.id}&online=1`);
		}
	}
	revalidatePath("/konto/auszahlung");
	redirect("/konto/auszahlung?gespeichert=1");
}

/** Shop admin only: the seller's share of this sale has been transferred. */
export async function markPayoutPaidAction(formData: FormData) {
	const session = await getSession();
	if (session?.user.role !== "admin") redirect("/login?next=/admin/auszahlungen");
	await markPayoutPaid(String(formData.get("id") ?? ""));
}

export async function buyContractAction(_state: { error?: string } | undefined, formData: FormData) {
	const contractId = String(formData.get("contractId") ?? "");
	const user = await currentUserOrLogin(`/marktplatz/${contractId}`);

	let url: string;
	try {
		url = await startPurchase(user, contractId, publicUrl);
	} catch (error) {
		if (error instanceof PurchaseError) return { error: error.message };
		console.error(error);
		return { error: "Die Zahlung konnte nicht gestartet werden. Bitte versuche es erneut." };
	}
	redirect(url);
}
