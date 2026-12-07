import { getDb, pageViews } from "@/db";
import { sql } from "drizzle-orm";

// Only known pages are counted, so nobody can fill the table with made-up paths
const PAGES =
	/^\/($|(marktplatz|verkaufen|products|search|cart|login|registrieren|konto|agb|dse|impressum|widerruf)$)/;
const DETAIL = /^\/(marktplatz|product|category)\/[^/]+$/;

export async function POST(request: Request) {
	const path = (await request.text()).slice(0, 200);
	const detail = DETAIL.exec(path);
	const page = detail ? `/${detail[1]}/…` : PAGES.test(path) ? path : null;
	const isBot = /bot|crawl|spider|headless/i.test(request.headers.get("user-agent") ?? "");

	if (page && !isBot) {
		await getDb()
			.insert(pageViews)
			.values({ day: new Date().toISOString().slice(0, 10), path: page })
			.onConflictDoUpdate({
				target: [pageViews.day, pageViews.path],
				set: { views: sql`${pageViews.views} + 1` },
			});
	}
	return new Response(null, { status: 204 });
}
