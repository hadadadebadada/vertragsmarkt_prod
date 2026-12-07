import "server-only";
import { statfs } from "node:fs/promises";
import os from "node:os";
import { contracts, getDb, pageViews, sales, users } from "@/db";
import { count, desc, eq, gte, sql, sum } from "drizzle-orm";

const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);
const isoDay = (date: Date) => date.toISOString().slice(0, 10);

export async function getDashboardStats() {
	const db = getDb();
	const since = isoDay(daysAgo(29));

	const [userTotals, latestUsers, contractCounts, saleTotals, latestSales, dailyViews, topPages] =
		await Promise.all([
			db
				.select({
					total: count(),
					google: count(users.googleId),
					week: sql<number>`count(*) filter (where ${users.createdAt} > now() - interval '7 days')`.mapWith(
						Number,
					),
					month: sql<number>`count(*) filter (where ${users.createdAt} > now() - interval '30 days')`.mapWith(
						Number,
					),
				})
				.from(users),
			db.query.users.findMany({
				columns: { id: true, name: true, email: true, googleId: true, createdAt: true },
				orderBy: desc(users.createdAt),
				limit: 10,
			}),
			db.select({ status: contracts.status, total: count() }).from(contracts).groupBy(contracts.status),
			db
				.select({
					total: count(),
					amount: sum(sales.amount).mapWith(Number),
					fees: sum(sales.fee).mapWith(Number),
					openPayouts: sql<number>`count(*) filter (where ${sales.payoutStatus} = 'pending')`.mapWith(Number),
				})
				.from(sales)
				.where(eq(sales.status, "paid")),
			db.query.sales.findMany({
				with: { contract: true, seller: { columns: { name: true } } },
				orderBy: desc(sales.createdAt),
				limit: 10,
			}),
			db
				.select({ day: pageViews.day, views: sum(pageViews.views).mapWith(Number) })
				.from(pageViews)
				.where(gte(pageViews.day, since))
				.groupBy(pageViews.day),
			db
				.select({ path: pageViews.path, views: sum(pageViews.views).mapWith(Number) })
				.from(pageViews)
				.where(gte(pageViews.day, since))
				.groupBy(pageViews.path)
				.orderBy(desc(sum(pageViews.views)))
				.limit(8),
		]);

	const byDay = new Map(dailyViews.map((d) => [d.day, d.views]));
	const visits = Array.from({ length: 30 }, (_, i) => {
		const day = isoDay(daysAgo(29 - i));
		return { day, views: byDay.get(day) ?? 0 };
	});

	return {
		users: userTotals[0],
		latestUsers,
		contracts: Object.fromEntries(contractCounts.map((c) => [c.status, c.total])),
		sales: saleTotals[0],
		latestSales,
		visits,
		topPages,
	};
}

const gb = (bytes: number) => `${(bytes / 1024 ** 3).toFixed(1)} GB`;
const mb = (bytes: number) => `${Math.round(bytes / 1024 ** 2)} MB`;

/** Values of the machine (or container) that runs this app instance. */
export async function getServerStats() {
	const started = performance.now();
	const [database] = await getDb().execute<{ size: string }>(
		sql`select pg_size_pretty(pg_database_size(current_database())) as size`,
	);
	const latency = Math.round(performance.now() - started);
	const disk = await statfs(process.cwd());
	const uptime = Math.floor(process.uptime() / 60);

	return [
		[
			"App läuft seit",
			`${Math.floor(uptime / 1440)} T ${Math.floor(uptime / 60) % 24} Std ${uptime % 60} Min`,
		],
		["Arbeitsspeicher App", mb(process.memoryUsage().rss)],
		["Arbeitsspeicher System", `${gb(os.totalmem() - os.freemem())} von ${gb(os.totalmem())} belegt`],
		[
			"CPU-Last (1 / 5 / 15 Min)",
			os
				.loadavg()
				.map((l) => l.toFixed(2))
				.join(" / "),
		],
		["CPU-Kerne", String(os.cpus().length)],
		["Speicherplatz frei", `${gb(disk.bavail * disk.bsize)} von ${gb(disk.blocks * disk.bsize)}`],
		["Datenbankgröße", database?.size ?? "–"],
		["Datenbank-Antwortzeit", `${latency} ms`],
		["Node.js", process.version],
	] as const;
}
