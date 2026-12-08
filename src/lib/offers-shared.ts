/** Rules for contracts users create from templates. Safe to use in client components. */

export const OFFER_FEE_PERCENT = 5;
/** Stripe does not charge less than 0,50 € */
export const MIN_FEE_CENTS = 50;
/** How long a request binds the provider's decision: after this it lapses (§ 148 BGB) */
export const REQUEST_DAYS = 7;
export const MAX_MIN_TERM_MONTHS = 24;

export type OfferType = "miete" | "kauf" | "tausch" | "leihe" | "dienst" | "werk";
export type PriceUnit = "einmalig" | "monatlich" | "taeglich" | "keiner";

type TypeConfig = {
	label: string;
	/** Name of the contract */
	contract: string;
	/** Noun for the offering party and the other party in the contract */
	provider: string;
	customer: string;
	law: string;
	examples: string;
	units: PriceUnit[];
	/** It is about a physical item (condition, defects, handover) */
	item: boolean;
	/** Reported to the tax office under the PStTG (sale of goods, personal services) */
	taxReport: boolean;
	/** The offer stays online after a contract (services can be booked by several customers) */
	repeatable: boolean;
};

export const OFFER_TYPES: Record<OfferType, TypeConfig> = {
	miete: {
		label: "Vermietung",
		contract: "Mietvertrag",
		provider: "Vermieter",
		customer: "Mieter",
		law: "§§ 535 ff. BGB",
		examples: "Werkzeug, Kamera, Beamer, Zelt, Spielekonsole",
		units: ["taeglich", "monatlich"],
		item: true,
		taxReport: false,
		repeatable: false,
	},
	kauf: {
		label: "Verkauf",
		contract: "Kaufvertrag",
		provider: "Verkäufer",
		customer: "Käufer",
		law: "§§ 433 ff. BGB",
		examples: "Computer, Fahrrad, Möbel",
		units: ["einmalig"],
		item: true,
		taxReport: true,
		repeatable: false,
	},
	tausch: {
		label: "Tausch",
		contract: "Tauschvertrag",
		provider: "Tauschpartner 1",
		customer: "Tauschpartner 2",
		law: "§ 480 BGB",
		examples: "Fahrrad gegen Spielekonsole",
		units: ["keiner"],
		item: true,
		taxReport: false,
		repeatable: false,
	},
	leihe: {
		label: "Leihe (kostenlos)",
		contract: "Leihvertrag",
		provider: "Verleiher",
		customer: "Entleiher",
		law: "§§ 598 ff. BGB",
		examples: "Bohrmaschine, Leiter, Campingausrüstung",
		units: ["keiner"],
		item: true,
		taxReport: false,
		repeatable: false,
	},
	dienst: {
		label: "Dienstleistung",
		contract: "Dienstvertrag",
		provider: "Dienstleister",
		customer: "Auftraggeber",
		law: "§§ 611 ff. BGB",
		examples: "Nachhilfe, Gitarrenunterricht, Gartenpflege, Computerhilfe",
		units: ["einmalig", "monatlich"],
		item: false,
		taxReport: true,
		repeatable: true,
	},
	werk: {
		label: "Werkleistung",
		contract: "Werkvertrag",
		provider: "Auftragnehmer",
		customer: "Besteller",
		law: "§§ 631 ff. BGB",
		examples: "Logo, Website, Videoschnitt, Gemälde, 3D-Modell",
		units: ["einmalig"],
		item: false,
		taxReport: true,
		repeatable: false,
	},
};

export const OFFER_TYPE_KEYS = Object.keys(OFFER_TYPES) as [OfferType, ...OfferType[]];
export const isOfferType = (v: unknown): v is OfferType => typeof v === "string" && v in OFFER_TYPES;

export const PRICE_UNIT_LABEL: Record<PriceUnit, string> = {
	einmalig: "einmalig",
	monatlich: "pro Monat",
	taeglich: "pro Tag",
	keiner: "",
};

export const CONDITIONS = {
	neu: "neu",
	"wie-neu": "neuwertig",
	gut: "gut erhalten",
	gebraucht: "gebraucht mit Gebrauchsspuren",
	defekt: "defekt / für Bastler",
} as const;
export type Condition = keyof typeof CONDITIONS;

export const RIGHTS = {
	keine: "Keine Nutzungsrechte (z. B. reine Reparatur oder Montage)",
	einfach: "Einfaches Nutzungsrecht (der Besteller darf das Werk nutzen, du auch)",
	ausschliesslich: "Ausschließliches Nutzungsrecht (nur der Besteller darf das Werk nutzen)",
} as const;

export const PAYMENT_METHODS = {
	ueberweisung: "Überweisung",
	bar: "Barzahlung bei Übergabe",
	paypal: "PayPal (Freunde und Familie ausgeschlossen)",
} as const;

export const OFFER_STATUS_LABEL = {
	draft: "Entwurf",
	active: "Online",
	closed: "Vergeben",
	blocked: "Gesperrt",
} as const;

export const AGREEMENT_STATUS_LABEL = {
	requested: "Angefragt",
	declined: "Abgelehnt",
	withdrawn: "Zurückgezogen",
	awaiting_fee: "Annahme läuft",
	concluded: "Abgeschlossen",
} as const;

/**
 * Areas Vertragsmarkt does not offer: they need a licence, a notary or a certain form, or carry risks
 * a template cannot cover. Shown to users and checked against title and description.
 */
export const EXCLUDED_AREAS: { label: string; pattern: RegExp }[] = [
	{
		label: "Kredite, Darlehen, Ratenzahlung, Geldanlagen, Kryptowerte",
		pattern: /kredit|darlehen|ratenzahlung|geldanlage|investment|krypto|bitcoin|zinsen/,
	},
	{ label: "Versicherungen und Bürgschaften", pattern: /versicherung|bürgschaft/ },
	{
		label: "Wohnungen, Räume, Garagen, Stellplätze, Grundstücke",
		pattern:
			/wohnung|zimmer|ferienhaus|garage|stellplatz|parkplatz|lagerraum|lagerfläche|grundstück|immobilie|untermiete|wg-zimmer|büroraum/,
	},
	{
		label: "Kraftfahrzeuge, Anhänger, Wohnmobile, E-Scooter",
		pattern: /\b(auto|pkw|kfz|lkw|motorrad|wohnmobil|wohnwagen|anhänger|e-scooter|roller|transporter)\b/,
	},
	{
		label: "Personenbeförderung und Fahrdienste",
		pattern: /personenbeförderung|fahrdienst|taxi|chauffeur|mitfahr/,
	},
	{
		label: "Medizin, Pflege, Therapie, Rechts- und Steuerberatung",
		pattern:
			/ärztlich|heilpraktik|therapie|physiotherap|pflegedienst|krankenpflege|rechtsberatung|anwalt|steuerberatung|steuererklärung/,
	},
	{
		label: "Kindertagespflege und Arbeitsverhältnisse",
		pattern: /tagesmutter|tagespflege|arbeitsvertrag|minijob|festanstellung/,
	},
	{
		label: "Zulassungspflichtiges Handwerk (z. B. Elektro, Gas, Heizung, Dach)",
		pattern: /elektroinstallation|gasinstallation|heizungsbau|dachdecker|schornstein|sanitärinstallation/,
	},
	{
		label: "Bewachung, Inkasso, Glücksspiel",
		pattern: /bewachung|sicherheitsdienst|inkasso|glücksspiel|wette|lotterie|casino/,
	},
	{
		label: "Waffen, Medikamente, Drogen, Tabak, Alkohol, lebende Tiere",
		pattern:
			/waffe|munition|messer|medikament|arznei|cannabis|droge|tabak|zigarett|vape|alkohol|schnaps|welpe|lebende tiere/,
	},
	{
		label: "Zugänge zu fremden Konten und Abos (Account-Sharing)",
		pattern: /account-sharing|account teilen|zugangsdaten|netflix|spotify|disney\+|abo teilen/,
	},
	{ label: "Erotische Dienstleistungen", pattern: /erotik|escort|sexuell/ },
];

/** The excluded areas a text touches; empty when it looks fine. Moderation stays responsible in the end. */
export function excludedAreasIn(text: string) {
	const lower = text.toLowerCase();
	return EXCLUDED_AREAS.filter((a) => a.pattern.test(lower)).map((a) => a.label);
}

/** Total value of a contract in cents, the basis of Vertragsmarkt's fee. */
export function contractValue(
	offer: { price: number; priceUnit: PriceUnit; minTermMonths: number | null },
	days?: number,
) {
	switch (offer.priceUnit) {
		case "einmalig":
			return offer.price;
		case "monatlich":
			return offer.price * (offer.minTermMonths ?? 1);
		case "taeglich":
			return offer.price * (days ?? 1);
		default:
			return 0;
	}
}

/** Fee the provider pays Vertragsmarkt when accepting; free for loans and swaps. */
export const offerFee = (value: number) =>
	value <= 0 ? 0 : Math.max(MIN_FEE_CENTS, Math.round((value * OFFER_FEE_PERCENT) / 100));

/** Checks a German tax id (Steuer-ID): 11 digits, no leading 0, check digit per ISO 7064 MOD 11,10. */
export function isValidTaxId(input: string) {
	const id = input.replace(/\s/g, "");
	if (!/^[1-9]\d{10}$/.test(id)) return false;
	let product = 10;
	for (const char of id.slice(0, 10)) {
		let sum = (Number(char) + product) % 10;
		if (sum === 0) sum = 10;
		product = (sum * 2) % 11;
	}
	const check = (11 - product) % 10;
	return check === Number(id[10]);
}

/** Days between two ISO dates, both included. */
export function daysBetween(start: string, end: string) {
	const ms = Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`);
	return Math.round(ms / 86_400_000) + 1;
}

/** Today in Germany as ISO date. */
export const todayIso = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });

export function addDays(iso: string, days: number) {
	const d = new Date(`${iso}T00:00:00Z`);
	d.setUTCDate(d.getUTCDate() + days);
	return d.toISOString().slice(0, 10);
}

export function addMonths(iso: string, months: number) {
	const d = new Date(`${iso}T00:00:00Z`);
	const day = d.getUTCDate();
	d.setUTCDate(1);
	d.setUTCMonth(d.getUTCMonth() + months);
	const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
	d.setUTCDate(Math.min(day, last));
	return d.toISOString().slice(0, 10);
}

export const formatDate = (iso: string) => {
	const [y, m, d] = iso.split("-");
	return `${d}.${m}.${y}`;
};

/**
 * Last day of a monthly contract after a notice given today: the notice period, but not before the
 * minimum term from the start has passed.
 */
export function terminationDate(
	start: string,
	minTermMonths: number,
	noticeWeeks: number,
	today = todayIso(),
) {
	const byNotice = addDays(today, noticeWeeks * 7);
	const minEnd = addDays(addMonths(start, minTermMonths), -1);
	return byNotice > minEnd ? byNotice : minEnd;
}

/** Text of the price, e.g. "75,00 € pro Monat". */
export function priceText(offer: { price: number; priceUnit: PriceUnit }) {
	if (offer.priceUnit === "keiner") return "kostenlos";
	const euro = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(
		offer.price / 100,
	);
	return offer.priceUnit === "einmalig" ? euro : `${euro} ${PRICE_UNIT_LABEL[offer.priceUnit]}`;
}

export type ProfileForContract = {
	name: string;
	street: string | null;
	postalCode: string | null;
	addressCity: string | null;
};

export const hasAddress = (u: ProfileForContract) =>
	!!u.street && !!u.postalCode && !!u.addressCity && u.name.trim().includes(" ");

/** Data the PStTG requires from providers of sales and services. */
export const hasTaxData = (u: ProfileForContract & { birthDate: string | null; taxId: string | null }) =>
	hasAddress(u) && !!u.birthDate && !!u.taxId;

/** Reasons a user can give when reporting a listing (Art. 16 DSA) */
export const REPORT_REASONS = {
	rechtswidrig: "Rechtswidriger Inhalt",
	verboten: "Verstößt gegen die AGB (ausgeschlossener Bereich)",
	betrug: "Betrugsverdacht / falsche Angaben",
	rechte: "Verletzt Rechte Dritter (z. B. Urheberrecht, Marke)",
	sonstiges: "Sonstiges",
} as const;
