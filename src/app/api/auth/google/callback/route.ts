import { getDb, users } from "@/db";
import { publicUrl } from "@/env.mjs";
import { createSession } from "@/lib/auth";
import { safeNext } from "@/lib/current-user";
import { GOOGLE_STATE_COOKIE, googleCredentials, googleRedirectUri } from "@/lib/google-auth";
import { notifyRegistration } from "@/lib/notifications";
import { eq } from "drizzle-orm";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const googleKeys = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

const stateSchema = z.object({ state: z.string(), verifier: z.string(), next: z.string() });
const profileSchema = z.object({
	sub: z.string(),
	email: z.string().email().toLowerCase(),
	email_verified: z.literal(true),
	name: z.string().optional(),
});

const redirectTo = (path: string) => NextResponse.redirect(new URL(path, publicUrl));

async function fetchProfile(code: string, verifier: string) {
	const credentials = googleCredentials();
	if (!credentials) throw new Error("Google login is not configured");

	const response = await fetch("https://oauth2.googleapis.com/token", {
		method: "POST",
		body: new URLSearchParams({
			code,
			client_id: credentials.clientId,
			client_secret: credentials.clientSecret,
			redirect_uri: googleRedirectUri(),
			grant_type: "authorization_code",
			code_verifier: verifier,
		}),
	});
	if (!response.ok) throw new Error(`Google token exchange failed: ${response.status}`);
	const { id_token } = z.object({ id_token: z.string() }).parse(await response.json());

	const { payload } = await jwtVerify(id_token, googleKeys, {
		issuer: ["https://accounts.google.com", "accounts.google.com"],
		audience: credentials.clientId,
	});
	return profileSchema.parse(payload);
}

export async function GET(request: NextRequest) {
	const params = request.nextUrl.searchParams;
	const cookieStore = await cookies();
	const raw = cookieStore.get(GOOGLE_STATE_COOKIE)?.value;
	cookieStore.delete(GOOGLE_STATE_COOKIE);

	try {
		const saved = stateSchema.parse(JSON.parse(raw ?? "null"));
		const code = params.get("code");
		if (!code || params.get("state") !== saved.state) return redirectTo("/login?error=google");

		const profile = await fetchProfile(code, saved.verifier);
		const db = getDb();
		let user = await db.query.users.findFirst({ where: eq(users.googleId, profile.sub) });
		if (!user) {
			// An existing password account is not linked automatically: registration does not verify
			// e-mail addresses, so someone else could have created it with this address.
			[user] = await db
				.insert(users)
				.values({ email: profile.email, name: profile.name ?? profile.email, googleId: profile.sub })
				.onConflictDoNothing({ target: users.email })
				.returning();
			if (!user) return redirectTo("/login?error=exists");
			notifyRegistration(user.email);
		}

		await createSession({ id: user.id, email: user.email, role: "user" });
		return redirectTo(safeNext(saved.next));
	} catch (error) {
		console.error("Google login failed", error);
		return redirectTo("/login?error=google");
	}
}
