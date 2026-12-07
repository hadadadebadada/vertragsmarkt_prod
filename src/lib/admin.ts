import { createHash, timingSafeEqual } from "node:crypto";

export const ADMIN_EMAIL = "info@vertragsmarkt.de";

const sameSecret = (a: string, b: string) =>
	timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

/** Admin accounts come from the environment only, they are not stored in the database. */
export function isAdminLogin(email: string, password: string) {
	const accounts = [
		[ADMIN_EMAIL, process.env.ADMIN_PW],
		[process.env.EMAIL?.toLowerCase(), process.env.PASSWORD],
	];
	return accounts.some(
		([adminEmail, secret]) => !!secret && email === adminEmail && sameSecret(password, secret),
	);
}
