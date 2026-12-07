import "server-only";
import nodemailer from "nodemailer";

type Mail = { to: string; subject: string; text: string };

/**
 * Sends a plain-text email from the info@vertragsmarkt.de mailbox (SMTP, hosted at Hostinger).
 * Without SMTP_PASSWORD nothing is sent, so local development works without a mailbox.
 */
export async function sendMail({ to, subject, text }: Mail) {
	const password = process.env.SMTP_PASSWORD;
	if (!password) {
		console.log(`[mail] SMTP_PASSWORD not set, not sending "${subject}"`);
		return;
	}
	const user = process.env.SMTP_USER || "info@vertragsmarkt.de";
	const port = Number(process.env.SMTP_PORT || 465);
	const transport = nodemailer.createTransport({
		host: process.env.SMTP_HOST || "smtp.hostinger.com",
		port,
		secure: port === 465,
		auth: { user, pass: password },
		connectionTimeout: 10_000,
	});
	await transport.sendMail({ from: `Vertragsmarkt <${user}>`, to, subject, text });
}
