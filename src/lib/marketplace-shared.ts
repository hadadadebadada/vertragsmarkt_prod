/** Marketplace constants and helpers that are safe to use in client components. */

/** Vertragsmarkt keeps this share of every sold contract. Listing a contract is free. */
export const PLATFORM_FEE_PERCENT = 5;

/** Minimum price, so the Stripe payment and the fee stay meaningful. */
export const MIN_PRICE_CENTS = 100;

export const PROVIDERS = ["Telekom", "Vodafone", "O2", "1&1", "Congstar", "freenet", "Sonstige"] as const;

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
