import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSessionFromRequest, refreshSession } from "./lib/auth";

/** Paths that need a signed-in user, and which role is required. */
const ProtectedPaths: { prefix: string; role?: "admin" }[] = [
	{ prefix: "/orders", role: "admin" },
	{ prefix: "/admin", role: "admin" },
	{ prefix: "/konto" },
];

export async function middleware(request: NextRequest) {
	const { pathname, search, searchParams } = request.nextUrl;

	// Return from Google: /login is the redirect URI registered with Google
	if (pathname === "/login") {
		if (searchParams.has("state") && (searchParams.has("code") || searchParams.has("error"))) {
			return NextResponse.rewrite(new URL(`/api/auth/google/callback${search}`, request.url));
		}
		return NextResponse.next();
	}

	const rule = ProtectedPaths.find((p) => pathname === p.prefix || pathname.startsWith(`${p.prefix}/`));
	const session = await getSessionFromRequest(request);

	if (rule && (!session || (rule.role && session.user.role !== rule.role))) {
		const loginUrl = new URL("/login", request.url);
		loginUrl.searchParams.set("next", pathname + search);
		return NextResponse.redirect(loginUrl);
	}

	return session ? refreshSession(session) : NextResponse.next();
}

export const config = {
	matcher: ["/login", "/orders/:path*", "/admin/:path*", "/konto/:path*"],
};
