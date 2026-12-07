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
