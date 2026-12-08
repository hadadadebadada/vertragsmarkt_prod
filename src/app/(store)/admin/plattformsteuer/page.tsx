import { getSession } from "@/lib/auth";
import { formatEuro } from "@/lib/marketplace-shared";
import { platformTaxReport } from "@/lib/platform-tax";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Plattformsteuer · Admin" };
export const dynamic = "force-dynamic";

export default async function PlatformTaxPage(props: { searchParams: Promise<{ jahr?: string }> }) {
	if ((await getSession())?.user.role !== "admin") redirect("/login?next=/admin/plattformsteuer");
	const year = Number((await props.searchParams).jahr) || new Date().getFullYear();
	const report = await platformTaxReport(year);

	return (
		<section className="grid gap-6 py-8">
			<h1 className="text-2xl font-bold">Plattformsteuer (PStTG) {year}</h1>
			<p className="max-w-2xl text-sm text-muted-foreground">
				Verkäufe sowie Dienst- und Werkleistungen aus eigenen Angeboten sind meldepflichtig. Die Meldung an
				das Bundeszentralamt für Steuern ist bis zum 31. Januar des Folgejahres fällig und wird über das
				BZStOnline-Portal übermittelt; diese Übersicht liefert die Daten dafür. Vorher ist die Registrierung
				als Plattformbetreiber beim BZSt nötig.
			</p>
			<form className="flex items-end gap-2 text-sm">
				<label className="grid gap-1">
					Jahr
					<input
						name="jahr"
						defaultValue={year}
						className="h-9 w-24 rounded-md border border-input bg-transparent px-3"
					/>
				</label>
				<button type="submit" className="h-9 rounded-md border px-3">
					Anzeigen
				</button>
				<a
					href={`/api/admin/plattformsteuer?jahr=${year}`}
					className="h-9 rounded-md border px-3 leading-9 underline"
				>
					CSV herunterladen
				</a>
			</form>
			{report.length === 0 ? (
				<p className="text-sm text-muted-foreground">Keine meldepflichtigen Verträge in {year}.</p>
			) : (
				<table className="w-full text-left text-sm tabular-nums">
					<thead className="text-muted-foreground">
						<tr>
							<th className="py-1 pr-4 font-normal">Anbieter</th>
							<th className="py-1 pr-4 font-normal">Verträge</th>
							<th className="py-1 pr-4 font-normal">Entgelt</th>
							<th className="py-1 pr-4 font-normal">Gebühren</th>
							<th className="py-1 pr-4 font-normal">Daten vollständig</th>
						</tr>
					</thead>
					<tbody>
						{report.map(({ provider: p, q }) => (
							<tr key={p.id} className="border-t">
								<td className="py-1.5 pr-4">{p.name}</td>
								<td className="py-1.5 pr-4">{q.reduce((s, x) => s + x.count, 0)}</td>
								<td className="py-1.5 pr-4">{formatEuro(q.reduce((s, x) => s + x.value, 0))}</td>
								<td className="py-1.5 pr-4">{formatEuro(q.reduce((s, x) => s + x.fees, 0))}</td>
								<td className="py-1.5 pr-4">{p.taxId && p.birthDate && p.street ? "ja" : "nein"}</td>
							</tr>
						))}
					</tbody>
				</table>
			)}
		</section>
	);
}
