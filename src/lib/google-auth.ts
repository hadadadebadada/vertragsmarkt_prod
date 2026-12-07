import { publicUrl } from "@/env.mjs";

export const GOOGLE_STATE_COOKIE = "google_oauth";

/** Google sends the user back to /login (the middleware forwards that to the callback route). */
export const googleRedirectUri = () => new URL("/login", publicUrl).toString();

export function googleCredentials() {
	const clientId = process.env.GOOGLE_CLIENT_ID;
	const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
	return clientId && clientSecret ? { clientId, clientSecret } : null;
}
