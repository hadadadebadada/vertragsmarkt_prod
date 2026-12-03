/** Marketplace constants and helpers that are safe to use in client components. */

/** Vertragsmarkt keeps this share of every sold contract. Listing a contract is free. */
export const PLATFORM_FEE_PERCENT = 5;

/** Minimum price, so the Stripe payment and the fee stay meaningful. */
export const MIN_PRICE_CENTS = 100;

export const PROVIDERS = ["Telekom", "Vodafone", "O2"] as const;
export type Provider = (typeof PROVIDERS)[number];

/**
 * Mobile providers offered in the form. Telekom, Vodafone and O2 have their own takeover steps and fees
 * (PROVIDER_INFO); every other provider, including free text, gets the general takeover description.
 */
export const MOBILE_PROVIDERS = [
	...PROVIDERS,
	"1&1",
	"Congstar",
	"freenet",
	"ALDI TALK",
	"Lidl Connect",
	"Otelo",
] as const;

export const CATEGORIES = {
	mobilfunk: {
		label: "Mobilfunk",
		examples: "Telekom, Vodafone, O2",
		numberLabel: "Rufnummer",
		providerPlaceholder: "",
		tariffPlaceholder: "z. B. GigaMobil M",
		hasData: true,
		hasCity: false,
	},
	internet: {
		label: "Internet & Festnetz",
		examples: "DSL, Kabel, Glasfaser",
		numberLabel: "Kundennummer",
		providerPlaceholder: "z. B. 1&1, Vodafone Kabel",
		tariffPlaceholder: "z. B. DSL 100",
		hasData: false,
		hasCity: true,
	},
	fitness: {
		label: "Fitness & Sport",
		examples: "Fitnessstudio, Kletterhalle, Schwimmbad",
		numberLabel: "Mitgliedsnummer",
		providerPlaceholder: "z. B. McFit, FitX",
		tariffPlaceholder: "z. B. Premium-Mitgliedschaft",
		hasData: false,
		hasCity: true,
	},
	freizeit: {
		label: "Freizeit & Tickets",
		examples: "Zoo, Freizeitpark, Museum, Jahreskarte",
		numberLabel: "Kunden- oder Kartennummer",
		providerPlaceholder: "z. B. Zoo Dresden",
		tariffPlaceholder: "z. B. Jahreskarte Familie",
		hasData: false,
		hasCity: true,
	},
	zeitung: {
		label: "Zeitung & Zeitschriften",
		examples: "Tageszeitung, Magazin, Digital-Abo",
		numberLabel: "Kundennummer",
		providerPlaceholder: "z. B. Sächsische Zeitung",
		tariffPlaceholder: "z. B. Digital-Abo Plus",
		hasData: false,
		hasCity: false,
	},
	sonstiges: {
		label: "Sonstiges",
		examples: "Alle anderen übertragbaren Verträge",
		numberLabel: "Vertrags- oder Kundennummer",
		providerPlaceholder: "z. B. Name des Anbieters",
		tariffPlaceholder: "z. B. Name des Vertrags",
		hasData: false,
		hasCity: true,
	},
} as const;

export type CategoryKey = keyof typeof CATEGORIES;
export const CATEGORY_KEYS = Object.keys(CATEGORIES) as [CategoryKey, ...CategoryKey[]];

/** Looks a category up safely; unknown values (old rows, tampered URLs) fall back to Mobilfunk. */
export const categoryOf = (key: string | null | undefined) =>
	CATEGORIES[(key as CategoryKey) ?? "mobilfunk"] ?? CATEGORIES.mobilfunk;

export const isCategory = (key: unknown): key is CategoryKey => typeof key === "string" && key in CATEGORIES;

/** Seller uploads, in the order shown on the contract. Keys point to objects in the S3 bucket. */
export const MAX_IMAGES = 6;

/** Images are served from our own route, the S3 bucket stays private. */
export const imageUrl = (key: string) => `/api/bilder/${key}`;

type ProviderInfo = {
	/** One-time fee the provider charges the new contract holder for a takeover, in cents; null when unknown. Stand: Dezember 2026 */
	transferFee: number | null;
	/** Official page of the provider that explains (and starts) the takeover */
	transferUrl: string | null;
	transferLabel: string;
	/** What the buyer has to do after the purchase */
	buyerSteps: string;
	/** What the seller has to do after the sale: write the contract over to the buyer */
	sellerSteps: string;
};

/** How a contract is taken over at each provider. Fees and links are the providers' own, check them from time to time. */
export const PROVIDER_INFO: Record<Provider, ProviderInfo> = {
	Telekom: {
		transferFee: 2495,
		transferUrl:
			"https://www.telekom.de/kontakt/e-mail-kontakt/mobilfunk/uebernahme-eines-mobilfunk-laufzeitvertrags",
		transferLabel: "Vertragsübernahme bei der Telekom",
		buyerSteps:
			"Ihr beantragt die Übernahme gemeinsam online bei der Telekom. Dafür brauchst du die Rufnummer des Vertrags, deinen Namen, deine Adresse und deine IBAN. Der Verkäufer stimmt der Übernahme ausdrücklich zu.",
		sellerSteps:
			"Beantrage gemeinsam mit dem Käufer die Vertragsübernahme online bei der Telekom und stimme der Übernahme ausdrücklich zu. Die Telekom informiert dich über die Übernahme.",
	},
	Vodafone: {
		transferFee: 2000,
		transferUrl: "https://www.vodafone.de/hilfe/hilfe-zur-vertragsuebernahme.html",
		transferLabel: "Vertragsübernahme bei Vodafone",
		buyerSteps:
			"Du erhältst den offiziellen Vodafone-Antrag zur Vertragsübernahme über den Link unten. Diesen musst du lediglich ergänzen, unterschreiben und anschließend postalisch an Vodafone senden.",
		sellerSteps:
			"Fülle gemeinsam mit dem Käufer den offiziellen Vodafone-Antrag zur Vertragsübernahme aus, unterschreibe ihn und sende ihn postalisch an Vodafone. Ein laufender Geräte-Ratenplan geht nicht auf den Käufer über.",
	},
	O2: {
		transferFee: 3499,
		transferUrl: "https://hilfe.o2online.de/o2-mobilfunk-vertrag-tarife-15/vertragsuebernahme-627389",
		transferLabel: "Vertragsübernahme bei O2",
		buyerSteps:
			"Bei O2 gibt es dafür kein Formular: Der Vertragsinhaberwechsel wird gemeinsam mit dem Verkäufer über „Mein O2“ beantragt, den Ablauf erklärt O2 über den Link unten.",
		sellerSteps:
			"Veranlasse gemeinsam mit dem Käufer den Vertragsinhaberwechsel bei O2 (ohne Formular, über „Mein O2“). Sonderkonditionen können dabei entfallen, Hardware wird nicht übertragen.",
	},
};

const GENERIC_TRANSFER: ProviderInfo = {
	transferFee: null,
	transferUrl: null,
	transferLabel: "",
	buyerSteps:
		"Ihr meldet den Wechsel des Vertragsinhabers gemeinsam beim Anbieter an. Der Verkäufer gibt dir dafür die Vertragsdaten, der Anbieter muss der Übernahme in der Regel zustimmen und kann dafür Gebühren verlangen.",
	sellerSteps:
		"Melde den Wechsel des Vertragsinhabers gemeinsam mit dem Käufer beim Anbieter an und stimme der Übernahme zu. Erst wenn der Anbieter die Übernahme bestätigt hat, ist der Vertrag übertragen.",
};

/** How the takeover works: provider-specific for Mobilfunk, a general description for everything else. */
export function transferInfo(contract: { category: string; provider: string }): ProviderInfo {
	if (contract.category === "mobilfunk") {
		return PROVIDER_INFO[contract.provider as Provider] ?? GENERIC_TRANSFER;
	}
	return GENERIC_TRANSFER;
}

/**
 * Months left on a contract today. The seller enters the term once; every full month the contract
 * is online counts it down. A sold contract keeps the term it had when it was sold.
 */
export function currentRemainingMonths(
	contract: { remainingMonths: number; remainingMonthsSetAt: Date; soldAt?: Date | null },
	now = new Date(),
) {
	const at = contract.soldAt && contract.soldAt < now ? contract.soldAt : now;
	const from = contract.remainingMonthsSetAt;
	let elapsed = (at.getFullYear() - from.getFullYear()) * 12 + (at.getMonth() - from.getMonth());
	if (at.getDate() < from.getDate()) elapsed -= 1;
	return Math.max(0, contract.remainingMonths - Math.max(0, elapsed));
}

/** What a seller still owes before a contract may go online (drafts can be saved without it). */
export const publishErrors = (
	data: { contractNumber?: string | null; category?: string },
	commitment: boolean,
) => {
	const errors: Record<string, string[]> = {};
	// The number identifies a mobile contract at the provider; for other contracts it is optional
	if (
		(data.category ?? "mobilfunk") === "mobilfunk" &&
		(data.contractNumber ?? "").replace(/\D/g, "").length < 6
	) {
		errors.contractNumber = [
			"Bitte gib die Rufnummer des Vertrags an, damit der Käufer ihn übernehmen kann.",
		];
	}
	if (!commitment) {
		errors.commitment = ["Bitte bestätige, dass du den Vertrag nach dem Verkauf auf den Käufer umschreibst."];
	}
	return errors;
};

/** "0177 22•••45": enough to recognise your own number, not enough to misuse it. */
export function maskContractNumber(number: string) {
	const clean = number.replace(/\s+/g, "");
	if (clean.length <= 6) return "•".repeat(clean.length);
	return `${clean.slice(0, 4)} ${clean.slice(4, 6)}${"•".repeat(clean.length - 8)}${clean.slice(-2)}`;
}

/** Everything the buyer pays for a takeover: to Vertragsmarkt now, to the provider later. */
export function offerCosts(
	contract: { price: number; monthlyFee: number; provider: string; category: string },
	remainingMonths: number,
) {
	const providerFee = transferInfo(contract).transferFee ?? 0;
	const oneTime = contract.price + providerFee;
	const overTerm = contract.monthlyFee * remainingMonths;
	return { providerFee, oneTime, overTerm, total: oneTime + overTerm };
}

export const MARKET_SORTS = {
	neu: "Neueste zuerst",
	"preis-auf": "Preis: aufsteigend",
	"preis-ab": "Preis: absteigend",
	"monatlich-auf": "Monatliche Kosten: aufsteigend",
} as const;
export type MarketSort = keyof typeof MARKET_SORTS;

/** Vertragsmarkt's fee for a sale, in cents. */
export const platformFee = (priceCents: number) => Math.round((priceCents * PLATFORM_FEE_PERCENT) / 100);

/** What the seller receives for a sale, in cents. */
export const sellerPayout = (priceCents: number) => priceCents - platformFee(priceCents);

export const PAYOUT_METHOD_LABEL = { iban: "Banküberweisung (IBAN)", paypal: "PayPal" } as const;

/** Strips spaces and upper-cases, so "de89 3704 …" and "DE89370400440532013000" compare equal. */
export const normalizeIban = (input: string) => input.replace(/\s+/g, "").toUpperCase();

/** Checks format and the ISO 13616 mod-97 checksum. */
export function isValidIban(input: string) {
	const iban = normalizeIban(input);
	if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban)) return false;
	if (iban.startsWith("DE") && iban.length !== 22) return false;
	const digits = [...(iban.slice(4) + iban.slice(0, 4))]
		.map((c) => (/[A-Z]/.test(c) ? String(c.charCodeAt(0) - 55) : c))
		.join("");
	let rest = 0;
	for (const d of digits) rest = (rest * 10 + Number(d)) % 97;
	return rest === 1;
}

/** "DE89 3704 0044 0532 0130 00" -> "DE89 •••• •••• •••• •• 3000" style hint for the UI. */
export const maskIban = (iban: string) => `${iban.slice(0, 4)} •••• •••• ${iban.slice(-4)}`;

/** Whether the seller has told us where to send the money. */
export const hasPayoutDetails = (user: {
	payoutMethod: "iban" | "paypal" | null;
	payoutIban: string | null;
	payoutPaypalEmail: string | null;
}) =>
	(user.payoutMethod === "iban" && !!user.payoutIban) ||
	(user.payoutMethod === "paypal" && !!user.payoutPaypalEmail);

export const formatEuro = (cents: number) =>
	new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(cents / 100);

/** Parses "49,99", "49.99" or "1.234,50" into cents; null when invalid. */
export function parseEuroToCents(input: unknown): number | null {
	if (typeof input !== "string") return null;
	let s = input.trim().replace(/\s|€/g, "");
	if (!s) return null;
	if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
	if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
	return Math.round(Number(s) * 100);
}

export const centsToInput = (cents: number) => (cents / 100).toFixed(2).replace(".", ",");

export const CONTRACT_STATUS_LABEL = {
	draft: "Offline",
	active: "Online",
	sold: "Verkauft",
} as const;

/**
 * Old "verkaufen" Stripe products from the Ablösesumme model. They stay in Stripe (existing
 * subscriptions keep running) but are hidden from the shop and can no longer be bought.
 */
export const isRetiredSellProduct = (product: { metadata?: { category?: string | null } | null }) =>
	product.metadata?.category === "verkaufen";
