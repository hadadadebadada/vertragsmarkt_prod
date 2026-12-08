/**
 * Contract texts for offers. Deterministic: fixed clauses plus the values from the form, no free
 * generation. Every change to a clause needs a new TEMPLATE_VERSION, so each contract shows which
 * wording it was concluded with. The clauses have to be reviewed by a lawyer before they are used.
 */
import {
	CONDITIONS,
	type Condition,
	OFFER_TYPES,
	type OfferType,
	PAYMENT_METHODS,
	type PriceUnit,
	type RIGHTS,
	addDays,
	contractValue,
	formatDate,
} from "./offers-shared";

export const TEMPLATE_VERSION = "2026-12-1";

export type TemplateOffer = {
	type: OfferType;
	title: string;
	description: string;
	city: string;
	price: number;
	priceUnit: PriceUnit;
	minTermMonths: number | null;
	noticeWeeks: number | null;
	maxDays: number | null;
	deposit: number;
	condition: string | null;
	knownDefects: string | null;
	exchangeWanted: string | null;
	deliveryDays: number | null;
	rights: string | null;
	handover: string | null;
	paymentMethod: string | null;
};

export type TemplateRequest = {
	providerName: string;
	customerName: string;
	startDate: string | null;
	endDate: string | null;
	customerItem: string | null;
	days?: number;
};

export type Party = { name: string; street: string; postalCode: string; city: string; email: string };

const euro = (cents: number) =>
	new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(cents / 100);

const LIABILITY =
	"Die Parteien haften unbeschränkt bei Vorsatz und grober Fahrlässigkeit sowie für Schäden aus der Verletzung des Lebens, des Körpers oder der Gesundheit. Bei leicht fahrlässiger Verletzung einer wesentlichen Vertragspflicht, deren Erfüllung die ordnungsgemäße Durchführung des Vertrags erst ermöglicht und auf deren Einhaltung die andere Partei regelmäßig vertrauen darf, ist die Haftung auf den vertragstypischen, vorhersehbaren Schaden begrenzt. Im Übrigen ist die Haftung für leichte Fahrlässigkeit ausgeschlossen.";

const SALE_WARRANTY = (seller: string) =>
	`Der Vertragsgegenstand wird unter Ausschluss der Haftung für Sachmängel verkauft. Dies gilt nicht für Mängel, die der ${seller} arglistig verschwiegen hat, nicht für eine vereinbarte Beschaffenheit (insbesondere die Angaben in § 1) und nicht für Ansprüche auf Schadensersatz wegen der Verletzung des Lebens, des Körpers oder der Gesundheit sowie wegen vorsätzlicher oder grob fahrlässiger Pflichtverletzung des ${seller}s.`;

const condition = (o: TemplateOffer) => {
	const c = CONDITIONS[o.condition as Condition];
	const defects = o.knownDefects?.trim()
		? `Bekannte Mängel: ${o.knownDefects.trim()}`
		: "Der Anbieter hat keine Mängel angegeben.";
	return c ? `Zustand: ${c}. ${defects}` : defects;
};

const payment = (o: TemplateOffer) =>
	PAYMENT_METHODS[o.paymentMethod as keyof typeof PAYMENT_METHODS] ?? PAYMENT_METHODS.ueberweisung;

/** Clauses that differ per contract type: [heading, paragraphs][] */
function clauses(o: TemplateOffer, r: TemplateRequest): [string, string[]][] {
	const t = OFFER_TYPES[o.type];
	const P = t.provider;
	const C = t.customer;
	const subject: [string, string[]] = [
		"§ 1 Vertragsgegenstand",
		[`„${o.title}“`, o.description.trim(), ...(t.item ? [condition(o)] : [])],
	];
	const start = r.startDate ? formatDate(r.startDate) : "dem Tag des Vertragsschlusses";

	const monthlyTerm = (what: string): [string, string[]] => [
		"§ 3 Laufzeit und Kündigung",
		[
			`Der Vertrag beginnt am ${start} und läuft auf unbestimmte Zeit.`,
			`Er kann von beiden Parteien mit einer Frist von ${o.noticeWeeks === 2 ? "zwei Wochen" : "vier Wochen"} gekündigt werden, frühestens jedoch zum Ablauf einer Mindestlaufzeit von ${o.minTermMonths} ${o.minTermMonths === 1 ? "Monat" : "Monaten"} ab Vertragsbeginn.`,
			"Die Kündigung bedarf der Textform (z. B. E-Mail oder Kündigung über das Nutzerkonto bei Vertragsmarkt).",
			`Das Recht zur außerordentlichen Kündigung aus wichtigem Grund bleibt unberührt. ${what}`.trim(),
		],
	];

	switch (o.type) {
		case "miete": {
			const daily = o.priceUnit === "taeglich";
			const total = daily ? contractValue(o, r.days) : 0;
			return [
				subject,
				[
					"§ 2 Miete und Zahlung",
					[
						daily
							? `Die Miete beträgt ${euro(o.price)} pro Tag, für die Mietzeit von ${r.days} ${r.days === 1 ? "Tag" : "Tagen"} insgesamt ${euro(total)}. Sie ist bei Übergabe des Mietgegenstands fällig.`
							: `Die Miete beträgt ${euro(o.price)} pro Monat. Sie ist monatlich im Voraus bis zum dritten Tag eines Monats fällig, für den ersten Monat bei Übergabe.`,
						`Zahlungsweise: ${payment(o)}. Die Zahlung erfolgt direkt an den ${P}, nicht an Vertragsmarkt.`,
						...(o.deposit > 0
							? [
									`Der ${C} leistet bei Übergabe eine Kaution von ${euro(o.deposit)}. Der ${P} zahlt sie nach Rückgabe unverzüglich, spätestens innerhalb von 14 Tagen zurück, soweit ihm keine Ansprüche aus diesem Vertrag zustehen. Mit solchen Ansprüchen darf er verrechnen.`,
								]
							: []),
					],
				],
				daily
					? [
							"§ 3 Mietzeit",
							[
								`Die Mietzeit beginnt am ${formatDate(r.startDate ?? "")} und endet am ${formatDate(r.endDate ?? "")}. Am letzten Tag gibt der ${C} den Mietgegenstand zurück.`,
								"Das Recht zur außerordentlichen Kündigung aus wichtigem Grund bleibt unberührt.",
							],
						]
					: monthlyTerm(`Nach Vertragsende gibt der ${C} den Mietgegenstand unverzüglich zurück.`),
				[
					"§ 4 Übergabe, Gebrauch und Rückgabe",
					[
						`Übergabe und Rückgabe: ${o.handover?.trim() || `persönlich in ${o.city}`}.`,
						`Der ${C} behandelt den Mietgegenstand pfleglich und nutzt ihn nur bestimmungsgemäß. Ohne Erlaubnis des ${P}s darf er ihn nicht Dritten überlassen.`,
						`Veränderungen und Verschlechterungen durch den vertragsgemäßen Gebrauch hat der ${C} nicht zu vertreten. Schäden und Verlust zeigt er dem ${P} unverzüglich an.`,
					],
				],
				["§ 5 Haftung", [LIABILITY]],
			];
		}
		case "kauf":
			return [
				subject,
				[
					"§ 2 Kaufpreis und Zahlung",
					[
						`Der Kaufpreis beträgt ${euro(o.price)}. Er ist bei Übergabe fällig, sofern die Parteien nichts anderes vereinbaren.`,
						`Zahlungsweise: ${payment(o)}. Die Zahlung erfolgt direkt an den ${P}, nicht an Vertragsmarkt.`,
						`Der Kaufgegenstand bleibt bis zur vollständigen Zahlung Eigentum des ${P}s.`,
					],
				],
				["§ 3 Übergabe", [`Übergabe: ${o.handover?.trim() || `Abholung in ${o.city}`}.`]],
				[
					"§ 4 Zusicherung des Verkäufers",
					[
						`Der ${P} versichert, dass er Eigentümer des Kaufgegenstands ist, dieser frei von Rechten Dritter ist und er ihn als Privatperson verkauft.`,
					],
				],
				["§ 5 Sachmängel und Haftung", [SALE_WARRANTY(P)]],
			];
		case "tausch":
			return [
				subject,
				[
					"§ 2 Gegenleistung",
					[
						`Im Tausch erhält der ${P} vom ${C}: „${r.customerItem?.trim() ?? ""}“.`,
						"Beide Parteien versichern, Eigentümer der getauschten Sachen zu sein und dass diese frei von Rechten Dritter sind. Es wird kein Geld gezahlt.",
					],
				],
				["§ 3 Übergabe", [`Übergabe Zug um Zug: ${o.handover?.trim() || `persönlich in ${o.city}`}.`]],
				[
					"§ 4 Sachmängel und Haftung",
					[
						"Auf den Tausch finden die Vorschriften über den Kauf entsprechende Anwendung (§ 480 BGB). Jede Partei gilt für die von ihr hingegebene Sache als Verkäufer.",
						"Jede Partei überlässt ihre Sache unter Ausschluss der Haftung für Sachmängel. Dies gilt nicht für arglistig verschwiegene Mängel, nicht für eine vereinbarte Beschaffenheit und nicht für Ansprüche auf Schadensersatz wegen der Verletzung des Lebens, des Körpers oder der Gesundheit sowie wegen vorsätzlicher oder grob fahrlässiger Pflichtverletzung.",
					],
				],
			];
		case "leihe":
			return [
				subject,
				[
					"§ 2 Unentgeltlichkeit und Leihzeit",
					[
						`Der ${P} überlässt dem ${C} den Gegenstand unentgeltlich zum Gebrauch vom ${formatDate(r.startDate ?? "")} bis zum ${formatDate(r.endDate ?? "")}.`,
						`Der ${P} kann die Sache vorzeitig zurückfordern, wenn er sie wegen eines nicht vorhergesehenen Umstands selbst benötigt, der ${C} sie vertragswidrig gebraucht oder sie einem Dritten überlässt (§ 605 BGB).`,
					],
				],
				[
					"§ 3 Übergabe, Gebrauch und Rückgabe",
					[
						`Übergabe und Rückgabe: ${o.handover?.trim() || `persönlich in ${o.city}`}.`,
						`Der ${C} behandelt die Sache pfleglich und überlässt sie nicht Dritten. Veränderungen und Verschlechterungen durch den vertragsgemäßen Gebrauch hat er nicht zu vertreten (§ 602 BGB).`,
					],
				],
				[
					"§ 4 Haftung",
					[
						`Der ${P} haftet nur für Vorsatz und grobe Fahrlässigkeit (§ 599 BGB) und für Mängel nur, wenn er sie arglistig verschwiegen hat (§ 600 BGB).`,
					],
				],
			];
		case "dienst": {
			const monthly = o.priceUnit === "monatlich";
			return [
				["§ 1 Leistung", [`„${o.title}“`, o.description.trim()]],
				[
					"§ 2 Vergütung und Zahlung",
					[
						monthly
							? `Die Vergütung beträgt ${euro(o.price)} pro Monat. Sie ist jeweils nach Ablauf eines Monats fällig.`
							: `Die Vergütung beträgt ${euro(o.price)}. Sie ist nach Erbringung der Leistung fällig.`,
						`Zahlungsweise: ${payment(o)}. Die Zahlung erfolgt direkt an den ${P}, nicht an Vertragsmarkt.`,
					],
				],
				monthly
					? monthlyTerm("")
					: [
							"§ 3 Termin",
							[
								r.startDate
									? `Die Leistung wird am ${formatDate(r.startDate)} oder zu einem anderen gemeinsam vereinbarten Termin erbracht.`
									: "Den Termin vereinbaren die Parteien gemeinsam.",
							],
						],
				[
					"§ 4 Durchführung",
					[
						`Der ${P} erbringt die Leistung selbstständig und eigenverantwortlich. Er unterliegt hinsichtlich Art und Weise der Ausführung keinen Weisungen; ein Arbeitsverhältnis wird nicht begründet.`,
						`Ort und Zeit der einzelnen Termine stimmen die Parteien miteinander ab. Für seine Steuern und Abgaben ist der ${P} selbst verantwortlich.`,
					],
				],
				["§ 5 Haftung", [LIABILITY]],
			];
		}
		case "werk": {
			const due = r.startDate
				? formatDate(addDays(r.startDate, o.deliveryDays ?? 14))
				: `${o.deliveryDays ?? 14} Tage nach Vertragsschluss`;
			const rights = (o.rights as keyof typeof RIGHTS) ?? "keine";
			return [
				["§ 1 Werk", [`„${o.title}“`, o.description.trim()]],
				[
					"§ 2 Vergütung und Zahlung",
					[
						`Die Vergütung beträgt ${euro(o.price)}. Sie ist bei Abnahme des Werks fällig (§ 641 BGB).`,
						`Zahlungsweise: ${payment(o)}. Die Zahlung erfolgt direkt an den ${P}, nicht an Vertragsmarkt.`,
					],
				],
				[
					"§ 3 Fertigstellung und Abnahme",
					[
						`Der ${P} stellt das Werk bis zum ${due} fertig. Der ${C} nimmt das vertragsgemäß hergestellte Werk ab; wegen unwesentlicher Mängel kann er die Abnahme nicht verweigern (§ 640 BGB).`,
						`Für Mängel gelten die gesetzlichen Vorschriften (§§ 633 ff. BGB). Der ${C} kann den Vertrag bis zur Vollendung des Werks jederzeit kündigen (§ 648 BGB).`,
					],
				],
				[
					"§ 4 Nutzungsrechte",
					rights === "keine"
						? [`Der ${C} erhält keine über den Besitz des Werks hinausgehenden Nutzungsrechte.`]
						: [
								`Soweit das Werk urheberrechtlich geschützt ist, räumt der ${P} dem ${C} mit vollständiger Zahlung ein ${rights === "einfach" ? "einfaches" : "ausschließliches"}, zeitlich und räumlich unbeschränktes Recht ein, das Werk für die vertraglich vorausgesetzten Zwecke zu nutzen (§ 31 UrhG).`,
								`Der ${P} versichert, dass das Werk keine Rechte Dritter verletzt.`,
							],
				],
				["§ 5 Haftung", [LIABILITY]],
			];
		}
	}
}

/** The agreed terms, fixed when the customer sends the request. */
export function renderTerms(offer: TemplateOffer, request: TemplateRequest) {
	const t = OFFER_TYPES[offer.type];
	const sections = clauses(offer, request);
	const lines = [
		`${t.contract} (${t.law})`,
		"",
		`zwischen ${request.providerName} (${t.provider}) und ${request.customerName} (${t.customer}).`,
		"",
	];
	for (const [heading, paragraphs] of sections) {
		lines.push(heading, ...paragraphs.map((p) => p.replace(/\s+$/g, "")), "");
	}
	const n = sections.length + 1;
	lines.push(
		`§ ${n} Schlussbestimmungen`,
		"Beide Parteien schließen diesen Vertrag als Privatpersonen (Verbraucher). Die besonderen Vorschriften für Verträge zwischen Unternehmern und Verbrauchern, insbesondere das Widerrufsrecht, gelten daher nicht.",
		"Nebenabreden sollen zur Beweissicherung in Textform festgehalten werden.",
		"Ist eine Bestimmung dieses Vertrags unwirksam, bleibt der Vertrag im Übrigen wirksam; an die Stelle der unwirksamen Bestimmung treten die gesetzlichen Vorschriften (§ 306 BGB).",
		"Es gilt das Recht der Bundesrepublik Deutschland.",
		"",
		`Hinweis: Dieser Vertrag wurde mit einer standardisierten Vorlage von Vertragsmarkt erstellt (Version ${TEMPLATE_VERSION}). Vertragsmarkt ist nicht Partei dieses Vertrags und erbringt keine Rechtsberatung.`,
	);
	return lines.join("\n");
}

const partyLines = (role: string, p: Party) => [
	`${role}: ${p.name}, ${p.street}, ${p.postalCode} ${p.city}, ${p.email}`,
];

/** The complete document: contract number, both parties with address, the agreed terms and how it was concluded. */
export function renderDocument({
	number,
	type,
	provider,
	customer,
	terms,
	requestedAt,
	concludedAt,
}: {
	number: string;
	type: OfferType;
	provider: Party;
	customer: Party;
	terms: string;
	requestedAt: Date;
	concludedAt: Date;
}) {
	const t = OFFER_TYPES[type];
	const time = (d: Date) => d.toLocaleString("de-DE", { timeZone: "Europe/Berlin" });
	return [
		`Vertragsnummer: ${number}`,
		"",
		...partyLines(t.provider, provider),
		...partyLines(t.customer, customer),
		"",
		terms,
		"",
		"Vertragsschluss",
		`Antrag des ${t.customer}s über Vertragsmarkt: ${time(requestedAt)}`,
		`Annahme durch den ${t.provider}: ${time(concludedAt)}`,
		"Der Vertrag wurde elektronisch durch Antrag und Annahme geschlossen; eine Unterschrift ist für diese Vertragsart gesetzlich nicht erforderlich.",
	].join("\n");
}
