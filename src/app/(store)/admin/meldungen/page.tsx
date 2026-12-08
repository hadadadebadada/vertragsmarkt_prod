import { decideReportAction, unblockAction } from "@/actions/offer-actions";
import { Button } from "@/components/ui/button";
import { contracts, getDb, offers, reports } from "@/db";
import { getSession } from "@/lib/auth";
import { REPORT_REASONS } from "@/lib/offers-shared";
import { desc, eq, isNotNull } from "drizzle-orm";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Meldungen · Admin" };
export const dynamic = "force-dynamic";

const href = (type: string, id: string) => `/${type === "angebot" ? "angebote" : "marktplatz"}/${id}`;

export default async function ReportsPage(props: { searchParams: Promise<{ fehler?: string }> }) {
	if ((await getSession())?.user.role !== "admin") redirect("/login?next=/admin/meldungen");
	const { fehler } = await props.searchParams;
	const db = getDb();
	const [list, blockedOffers, blockedContracts] = await Promise.all([
		db.select().from(reports).orderBy(desc(reports.createdAt)).limit(200),
		db.select().from(offers).where(eq(offers.status, "blocked")),
		db.select().from(contracts).where(isNotNull(contracts.blockedReason)),
	]);
	const open = list.filter((r) => r.status === "open");

	return (
		<section className="grid gap-8 py-8">
			<div>
				<h1 className="text-2xl font-bold">Meldungen</h1>
				<p className="mt-2 max-w-2xl text-sm text-muted-foreground">
					Meldungen nach Art. 16 DSA. Entscheide zügig und begründe jede Entscheidung: Die Begründung geht per
					E-Mail an den Meldenden und bei einer Sperre an den Anbieter (Art. 17 DSA).
				</p>
				{fehler && (
					<p className="mt-2 text-sm text-destructive">
						Bitte gib eine Begründung mit mindestens 10 Zeichen an.
					</p>
				)}
			</div>

			<div className="grid gap-3">
				<h2 className="font-semibold">Offen ({open.length})</h2>
				{open.length === 0 && <p className="text-sm text-muted-foreground">Keine offenen Meldungen.</p>}
				{open.map((r) => (
					<div key={r.id} className="grid gap-2 rounded-lg border p-4 text-sm">
						<p>
							<a
								href={href(r.targetType, r.targetId)}
								className="font-medium underline"
								target="_blank"
								rel="noreferrer"
							>
								{r.targetType === "angebot" ? "Angebot" : "Vertragsübernahme"} ansehen
							</a>{" "}
							· {REPORT_REASONS[r.reason as keyof typeof REPORT_REASONS] ?? r.reason} ·{" "}
							{r.createdAt.toLocaleString("de-DE", { timeZone: "Europe/Berlin" })}
						</p>
						<p className="whitespace-pre-wrap">{r.explanation}</p>
						<p className="text-muted-foreground">
							Von {r.reporterName} ({r.reporterEmail})
						</p>
						<form action={decideReportAction} className="grid gap-2">
							<input type="hidden" name="id" value={r.id} />
							<textarea
								name="reason"
								rows={2}
								required
								minLength={10}
								placeholder="Begründung (Sachverhalt und Grund, z. B. Verstoß gegen § 5 AGB: Kfz-Vermietung)"
								className="rounded-md border border-input bg-transparent px-3 py-2"
							/>
							<div className="flex gap-2">
								<Button type="submit" name="decision" value="block" size="sm">
									Sperren
								</Button>
								<Button type="submit" name="decision" value="reject" size="sm" variant="outline">
									Nicht sperren
								</Button>
							</div>
						</form>
					</div>
				))}
			</div>

			<div className="grid gap-2">
				<h2 className="font-semibold">Gesperrt</h2>
				{[
					...blockedOffers.map((o) => ({
						type: "angebot",
						id: o.id,
						title: o.title,
						reason: o.blockedReason,
					})),
					...blockedContracts.map((c) => ({
						type: "vertrag",
						id: c.id,
						title: `${c.provider} ${c.tariff}`,
						reason: c.blockedReason,
					})),
				].map((b) => (
					<form
						key={b.id}
						action={unblockAction}
						className="flex flex-wrap items-center gap-3 rounded-lg border p-3 text-sm"
					>
						<input type="hidden" name="targetType" value={b.type} />
						<input type="hidden" name="targetId" value={b.id} />
						<a href={href(b.type, b.id)} className="font-medium underline">
							{b.title}
						</a>
						<span className="text-muted-foreground">{b.reason}</span>
						<Button type="submit" size="sm" variant="outline" className="ml-auto">
							Sperre aufheben
						</Button>
					</form>
				))}
			</div>

			<div className="grid gap-2">
				<h2 className="font-semibold">Erledigt</h2>
				{list
					.filter((r) => r.status !== "open")
					.map((r) => (
						<p key={r.id} className="text-sm">
							{r.decidedAt?.toLocaleDateString("de-DE")} ·{" "}
							{r.status === "blocked" ? "gesperrt" : "nicht gesperrt"} ·{" "}
							<a href={href(r.targetType, r.targetId)} className="underline">
								Inhalt
							</a>{" "}
							· {r.decision}
						</p>
					))}
			</div>
		</section>
	);
}
