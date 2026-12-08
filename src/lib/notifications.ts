import "server-only";
import { publicUrl } from "@/env.mjs";
import { after } from "next/server";
import { sendMail } from "./mail";

/** Sends after the response, so a slow or failing mail server never breaks the user's action. */
function notify(mail: Parameters<typeof sendMail>[0]) {
	after(() => sendMail(mail).catch((error) => console.error("Sending email failed:", error)));
}

const body = (...lines: string[]) => [...lines, "", "Dein Vertragsmarkt-Team"].join("\n");

type Recipient = { email: string; name: string };
type ContractRef = { id: string; provider: string; tariff: string };

export function notifyRegistration(email: string) {
	// No user-chosen text in this mail: the address is not verified at this point
	notify({
		to: email,
		subject: "Willkommen bei Vertragsmarkt",
		text: body(
			"Hallo,",
			"",
			"für diese E-Mail-Adresse wurde ein Konto bei Vertragsmarkt erstellt.",
			`Dein Konto: ${publicUrl}/konto`,
			"",
			"Du hast dich nicht registriert? Dann antworte bitte auf diese E-Mail.",
		),
	});
}

export function notifyContractOnline(seller: Recipient, contract: ContractRef) {
	const name = `${contract.provider} ${contract.tariff}`;
	notify({
		to: seller.email,
		subject: `Dein Vertrag ist online: ${name}`,
		text: body(
			`Hallo ${seller.name},`,
			"",
			`dein Vertrag ${name} ist jetzt im Marktplatz sichtbar:`,
			`${publicUrl}/marktplatz/${contract.id}`,
		),
	});
}

export function notifyPurchaseStarted(seller: Recipient, contract: ContractRef) {
	const name = `${contract.provider} ${contract.tariff}`;
	notify({
		to: seller.email,
		subject: `Jemand möchte deinen Vertrag kaufen: ${name}`,
		text: body(
			`Hallo ${seller.name},`,
			"",
			`ein Käufer hat gerade den Bezahlvorgang für deinen Vertrag ${name} gestartet.`,
			"Du musst noch nichts tun. Sobald die Zahlung eingegangen ist, melden wir uns mit den nächsten Schritten.",
		),
	});
}

export function notifyPasswordReset(email: string, token: string) {
	notify({
		to: email,
		subject: "Passwort zurücksetzen",
		text: body(
			"Hallo,",
			"",
			"über diesen Link kannst du ein neues Passwort festlegen. Er ist eine Stunde und nur einmal gültig:",
			`${new URL("/api/auth/reset", publicUrl)}?token=${token}`,
			"",
			"Du hast das nicht angefordert? Dann ignoriere diese E-Mail, dein Passwort bleibt unverändert.",
		),
	});
}

type Person = { email: string; name: string };
type AgreementMail = {
	id: string;
	number: string;
	fee: number;
	document: string | null;
	terminationEffective: string | null;
};

const euro = (cents: number) =>
	new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(cents / 100);

export function notifyAgreementRequested(provider: Person, customerName: string, title: string, id: string) {
	notify({
		to: provider.email,
		subject: `Neue Anfrage: ${title}`,
		text: body(
			`Hallo ${provider.name},`,
			"",
			`${customerName} möchte mit dir einen Vertrag über „${title}“ schließen.`,
			"Du kannst die Anfrage 7 Tage lang annehmen oder ablehnen, danach erlischt sie:",
			`${publicUrl}/konto/abschluesse/${id}`,
		),
	});
}

export function notifyAgreementDeclined(customer: Person, title: string, reason: string) {
	notify({
		to: customer.email,
		subject: `Deine Anfrage: ${title}`,
		text: body(`Hallo ${customer.name},`, "", `${reason} Es ist kein Vertrag zustande gekommen.`),
	});
}

/** Sends the complete contract to both parties, on a durable medium (§ 126b BGB). */
export function notifyAgreementConcluded(provider: Person, customer: Person, a: AgreementMail) {
	const contract = ["", "--- Vertrag ---", "", a.document ?? ""];
	for (const [person, other] of [
		[provider, customer],
		[customer, provider],
	] as const) {
		const isProvider = person === provider;
		notify({
			to: person.email,
			subject: `Vertrag geschlossen: ${a.number}`,
			text: body(
				`Hallo ${person.name},`,
				"",
				`dein Vertrag mit ${other.name} ist geschlossen. Der vollständige Vertrag steht unten und in deinem Konto:`,
				`${publicUrl}/konto/abschluesse/${a.id}`,
				"",
				`Kontakt deines Vertragspartners: ${other.name}, ${other.email}`,
				"Zahlungen aus dem Vertrag laufen direkt zwischen euch, nicht über Vertragsmarkt.",
				...(isProvider && a.fee > 0
					? [
							"",
							`Für die Vermittlung hast du Vertragsmarkt eine Gebühr von ${euro(a.fee)} gezahlt. Du hast verlangt, dass Vertragsmarkt vor Ablauf der Widerrufsfrist tätig wird, und bestätigt, dass dein Widerrufsrecht für diese Gebühr mit dem Vertragsschluss erlischt (§ 356 Abs. 4 BGB).`,
						]
					: []),
				...contract,
			),
		});
	}
}

export function notifyAgreementTerminated(
	provider: Person,
	customer: Person,
	a: AgreementMail,
	by: "provider" | "customer",
) {
	const [from, to] = by === "provider" ? [provider, customer] : [customer, provider];
	const [y, m, d] = (a.terminationEffective ?? "").split("-");
	for (const person of [from, to]) {
		notify({
			to: person.email,
			subject: `Kündigung Vertrag ${a.number}`,
			text: body(
				`Hallo ${person.name},`,
				"",
				`${from.name} hat den Vertrag ${a.number} gekündigt. Er endet am ${d}.${m}.${y}.`,
				`${publicUrl}/konto/abschluesse/${a.id}`,
			),
		});
	}
}

export function notifyReportReceived(reporter: Person, url: string) {
	notify({
		to: reporter.email,
		subject: "Deine Meldung ist eingegangen",
		text: body(
			`Hallo ${reporter.name},`,
			"",
			`danke für deine Meldung zu ${url}. Wir prüfen sie und informieren dich über unsere Entscheidung.`,
		),
	});
	notify({
		to: "info@vertragsmarkt.de",
		subject: "Neue Meldung",
		text: `${url}\n${publicUrl}/admin/meldungen`,
	});
}

export function notifyReportDecision(reporter: Person, url: string, blocked: boolean, reason: string) {
	notify({
		to: reporter.email,
		subject: "Entscheidung zu deiner Meldung",
		text: body(
			`Hallo ${reporter.name},`,
			"",
			`wir haben deine Meldung zu ${url} geprüft. ${blocked ? "Wir haben den Inhalt gesperrt." : "Wir haben den Inhalt nicht gesperrt."}`,
			`Begründung: ${reason}`,
			"",
			"Du kannst der Entscheidung per Antwort auf diese E-Mail widersprechen. Der Rechtsweg zu den Gerichten bleibt offen.",
		),
	});
}

/** Statement of reasons for blocking a listing (Art. 17 DSA). */
export function notifyBlocked(owner: Person, title: string, reason: string, fromReport: boolean) {
	notify({
		to: owner.email,
		subject: `Dein Angebot wurde gesperrt: ${title}`,
		text: body(
			`Hallo ${owner.name},`,
			"",
			`wir haben dein Angebot „${title}“ gesperrt. Es ist nicht mehr im Marktplatz sichtbar.`,
			`Anlass: ${fromReport ? "Meldung eines Dritten" : "eigene Prüfung durch Vertragsmarkt"}. Die Entscheidung wurde von einem Menschen getroffen, nicht automatisiert.`,
			`Begründung: ${reason}`,
			"Grundlage: unsere AGB (Verbotene Angebote) beziehungsweise die geltenden Gesetze.",
			"",
			"Du kannst der Entscheidung per Antwort auf diese E-Mail widersprechen; wir prüfen sie dann erneut. Der Rechtsweg zu den Gerichten bleibt offen.",
		),
	});
}
