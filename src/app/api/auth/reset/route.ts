import { publicUrl } from "@/env.mjs";
import { RESET_COOKIE } from "@/lib/password-reset";
import { type NextRequest, NextResponse } from "next/server";

/** Moves the token from the mailed link into a cookie, so it does not end up in analytics or history. */
export function GET(request: NextRequest) {
	const response = NextResponse.redirect(new URL("/passwort-neu", publicUrl));
	response.cookies.set(RESET_COOKIE, request.nextUrl.searchParams.get("token") ?? "", {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		sameSite: "lax",
		path: "/",
		maxAge: 60 * 60,
	});
	return response;
}
