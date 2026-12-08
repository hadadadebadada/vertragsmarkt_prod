import { logoutAction } from "@/actions/auth-actions";
import { Button } from "@/components/ui/button";
import { getDashboardStats, getServerStats } from "@/lib/admin-stats";
import { getSession } from "@/lib/auth";
import { formatEuro } from "@/lib/marketplace";
import { YnsLink } from "@/ui/yns-link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Dashboard · Admin" };
export const dynamic = "force-dynamic";

const SALE_STATUS = { pending: "offen", paid: "bezahlt", expired: "abgelaufen" };

const formatDay = (date: Date) => date.toLocaleDateString("de-DE", { timeZone: "Europe/Berlin" });

const Tile = ({ label, value, hint }: { label: string; value: string | number; hint?: string }) => (
	<div className="rounded-lg border p-4">
		<p className="text-sm text-muted-foreground">{label}</p>
		<p className="mt-1 text-2xl font-semibold">{value}</p>
		{hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
	</div>
);

const Panel = ({ title, children }: { title: string; children: React.ReactNode }) => (
	<section className="min-w-0 rounded-lg border p-4">
		<h2 className="mb-3 font-semibold">{title}</h2>
		{children}
	</section>
);

const Table = ({ head, rows }: { head: string[]; rows: { key: string; cells: (string | number)[] }[] }) =>
	rows.length === 0 ? (
		<p className="text-sm text-muted-foreground">Noch keine Daten.</p>
	) : (
		<div className="overflow-x-auto">
			<table className="w-full text-left text-sm tabular-nums">
				<thead className="text-muted-foreground">
					<tr>
						{head.map((h) => (
							<th key={h} className="py-1 pr-4 font-normal">
								{h}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{rows.map((row) => (
						<tr key={row.key} className="border-t">
							{row.cells.map((cell, i) => (
								<td key={head[i]} className="py-1.5 pr-4">
									{cell}
								</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);

export default async function AdminDashboardPage() {
	// Also enforced in middleware.ts; checked again because this page shows personal data
	if ((await getSession())?.user.role !== "admin") redirect("/login?next=/admin");

	const [stats, server] = await Promise.all([getDashboardStats(), getServerStats()]);
	const { users, sales, visits, contracts } = stats;
	const max = Math.max(1, ...visits.map((v) => v.views));
	const total = visits.reduce((sum, v) => sum + v.views, 0);
	const label = (day: string) => formatDay(new Date(day));

	return (
		<div className="grid gap-6 py-8">
			<header className="flex flex-wrap items-center justify-between gap-3">
				<h1 className="text-2xl font-bold">Dashboard</h1>
				<nav className="flex flex-wrap items-center gap-4 text-sm">
					<YnsLink href="/admin/auszahlungen" className="underline">
						Auszahlungen ({sales?.openPayouts ?? 0} offen)
					</YnsLink>
					<YnsLink href="/admin/meldungen" className="underline">
						Meldungen
					</YnsLink>
					<YnsLink href="/admin/plattformsteuer" className="underline">
						Plattformsteuer
					</YnsLink>
					<YnsLink href="/orders" className="underline">
						Shop-Bestellungen
					</YnsLink>
					<form action={logoutAction}>
						<Button type="submit" variant="outline" size="sm">
							Abmelden
						</Button>
					</form>
				</nav>
			</header>

			<div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
				<Tile
					label="Registrierte Nutzer"
					value={users?.total ?? 0}
					hint={`+${users?.week ?? 0} in 7 Tagen · +${users?.month ?? 0} in 30 Tagen · ${users?.google ?? 0} mit Google`}
				/>
				<Tile
					label="Umsatz Marktplatz"
					value={formatEuro(sales?.amount ?? 0)}
					hint={`${sales?.total ?? 0} bezahlte Verkäufe`}
				/>
				<Tile label="Gebühren (Einnahmen)" value={formatEuro(sales?.fees ?? 0)} />
				<Tile
					label="Verträge online"
					value={contracts.active ?? 0}
					hint={`${contracts.sold ?? 0} verkauft · ${contracts.draft ?? 0} Entwürfe`}
				/>
			</div>

			<Panel title={`Seitenaufrufe pro Tag, letzte 30 Tage (gesamt ${total})`}>
				<p className="text-xs text-muted-foreground tabular-nums">Maximum: {max}</p>
				<div className="mt-1 flex h-40 items-end gap-0.5 border-b">
					{visits.map((v) => (
						<div
							key={v.day}
							className="group flex h-full flex-1 items-end"
							title={`${label(v.day)}: ${v.views} Aufrufe`}
						>
							<div
								className="w-full rounded-t bg-[#2a78d6] group-hover:opacity-70 dark:bg-[#3987e5]"
								style={{ height: `${(v.views / max) * 100}%` }}
							/>
						</div>
					))}
				</div>
				<div className="mt-1 flex justify-between text-xs text-muted-foreground">
					<span>{label(visits[0]?.day ?? "")}</span>
					<span>heute</span>
				</div>
				<details className="mt-3 text-sm">
					<summary className="cursor-pointer text-muted-foreground">Als Tabelle anzeigen</summary>
					<Table
						head={["Tag", "Aufrufe"]}
						rows={visits.map((v) => ({ key: v.day, cells: [label(v.day), v.views] }))}
					/>
				</details>
			</Panel>

			<div className="grid gap-6 lg:grid-cols-2">
				<Panel title="Meistbesuchte Seiten (30 Tage)">
					<Table
						head={["Seite", "Aufrufe"]}
						rows={stats.topPages.map((p) => ({ key: p.path, cells: [p.path, p.views] }))}
					/>
				</Panel>
				<Panel title="Server">
					<Table head={["Wert", "Aktuell"]} rows={server.map(([k, v]) => ({ key: k, cells: [k, v] }))} />
				</Panel>
			</div>

			<Panel title="Letzte Zahlungen">
				<Table
					head={["Datum", "Vertrag", "Verkäufer", "Betrag", "Gebühr", "Status"]}
					rows={stats.latestSales.map((s) => ({
						key: s.id,
						cells: [
							formatDay(s.createdAt),
							`${s.contract.provider} ${s.contract.tariff}`,
							s.seller.name,
							formatEuro(s.amount),
							formatEuro(s.fee),
							SALE_STATUS[s.status],
						],
					}))}
				/>
			</Panel>

			<Panel title="Neueste Nutzer">
				<Table
					head={["Registriert", "Name", "E-Mail", "Anmeldung"]}
					rows={stats.latestUsers.map((u) => ({
						key: u.id,
						cells: [formatDay(u.createdAt), u.name, u.email, u.googleId ? "Google" : "Passwort"],
					}))}
				/>
			</Panel>
		</div>
	);
}
