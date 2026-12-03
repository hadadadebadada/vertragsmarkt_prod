import "server-only";

/**
 * Sends a plain-text email through Resend (https://resend.com). Without RESEND_API_KEY nothing is
 * sent and the message is only logged, so local development works without an email provider.
 */
export async function sendMail({ to, subject, text }: { to: string; subject: string; text: string }) {
	const apiKey = process.env.RESEND_API_KEY;
	if (!apiKey) {
		console.log(`[mail] RESEND_API_KEY not set, not sending "${subject}" to ${to}`);
		return;
	}
	const response = await fetch("https://api.resend.com/emails", {
		method: "POST",
		headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
		body: JSON.stringify({
			from: process.env.MAIL_FROM || "Vertragsmarkt <info@vertragsmarkt.de>",
			to,
			subject,
			text,
		}),
	});
	if (!response.ok) {
		throw new Error(`Sending email failed: ${response.status} ${await response.text()}`);
	}
}
