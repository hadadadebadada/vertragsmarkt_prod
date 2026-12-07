import { createHash, randomBytes } from "node:crypto";
import { publicUrl } from "@/env.mjs";
import { safeNext } from "@/lib/current-user";
import { GOOGLE_STATE_COOKIE, googleCredentials, googleRedirectUri } from "@/lib/google-auth";
import { type NextRequest, NextResponse } from "next/server";

/** Starts the Google sign-in (OAuth code flow with PKCE). */
export async function GET(request: NextRequest) {
	const credentials = googleCredentials();
	if (!credentials) return NextResponse.redirect(new URL("/login?error=google", publicUrl));

	const state = randomBytes(24).toString("base64url");
	const verifier = randomBytes(48).toString("base64url");

	const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
	url.search = new URLSearchParams({
		client_id: credentials.clientId,
		redirect_uri: googleRedirectUri(),
		response_type: "code",
		scope: "openid email profile",
		state,
		code_challenge: createHash("sha256").update(verifier).digest("base64url"),
		code_challenge_method: "S256",
		prompt: "select_account",
	}).toString();

	const response = NextResponse.redirect(url);
	response.cookies.set(
		GOOGLE_STATE_COOKIE,
		JSON.stringify({ state, verifier, next: safeNext(request.nextUrl.searchParams.get("next")) }),
		{
			httpOnly: true,
			secure: process.env.NODE_ENV === "production",
			sameSite: "lax",
			path: "/",
			maxAge: 10 * 60,
		},
	);
	return response;
}
