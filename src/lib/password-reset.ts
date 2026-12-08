import "server-only";
import { type User, getDb, users } from "@/db";
import { eq } from "drizzle-orm";
import { SignJWT, decodeJwt, jwtVerify } from "jose";

export const RESET_COOKIE = "password_reset";

/**
 * The key includes the current password hash: once the password changes, every older link stops
 * working. So links are single-use without storing anything.
 */
function key(user: User) {
	if (!process.env.SECRET) throw new Error("SECRET must be defined");
	return new TextEncoder().encode(`${process.env.SECRET}:reset:${user.passwordHash ?? ""}`);
}

export function createResetToken(user: User) {
	return new SignJWT()
		.setProtectedHeader({ alg: "HS256" })
		.setSubject(user.id)
		.setExpirationTime("1h")
		.sign(key(user));
}

/** The user the token was issued for, or null if it is invalid, expired or already used. */
export async function userForResetToken(token: string | undefined) {
	if (!token) return null;
	try {
		const { sub } = decodeJwt(token);
		if (!sub) return null;
		const user = await getDb().query.users.findFirst({ where: eq(users.id, sub) });
		if (!user) return null;
		await jwtVerify(token, key(user), { algorithms: ["HS256"] });
		return user;
	} catch {
		return null;
	}
}
