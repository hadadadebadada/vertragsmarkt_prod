import { acceptAction, declineAction, terminateAction, withdrawAction } from "@/actions/offer-actions";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/current-user";
import { formatEuro } from "@/lib/marketplace-shared";
import {
	AGREEMENT_STATUS_LABEL,
	OFFER_TYPES,
	completeFee,
	formatDate,
	getAgreement,
	isExpired,
	requestDeadline,
	terminationDate,
	todayIso,
} from "@/lib/offers";
import { PrintButton } from "@/ui/print-button";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Vertrag · Vertragsmarkt" };

export default async function AgreementPage(props: {
	params: Promise<{ id: string }>;
	searchParams: Promise<{ session_id?: string; fehler?: string; abgebrochen?: string; angefragt?: string }>;
}) {
	const { id } = await props.params;
	const sp = await props.searchParams;
	const user = await requireUser(`/konto/abschluesse/${id}`);
	// Back from paying the fee: conclude right away (the webhook does the same, whichever is first)
	if (sp.session_id?.startsWith("cs_")) await completeFee(sp.session_id).catch((e) => console.error(e));
	const a = await getAgreement(user.id, id);
	if (!a) notFound();

	const t = OFFER_TYPES[a.offer.type];
	const mine = a.providerId === user.id;
	const other = mine ? a.customer : a.provider;
	const expired = isExpired(a);
	const open = (a.status === "requested" || a.status === "awaiting_fee") && !expired;
	const monthly = a.offer.priceUnit === "monatlich";
	const start =
		a.startDate ?? a.concludedAt?.toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }) ?? todayIso();
	const wouldEnd = monthly
		? terminationDate(start, a.offer.minTermMonths ?? 1, a.offer.noticeWeeks ?? 4)
		: null;

	return (
		<section className="grid max-w-3xl gap-6">
			<div>
				<p className="text-sm text-muted-foreground">
					{t.contract} · {a.number}
				</p>
				<h1 className="text-2xl font-bold">{a.offer.title}</h1>
				<p className="mt-1">
					{mine ? t.customer : t.provider}: {other.name}
					{a.status === "concluded" && ` · ${other.email}`}
				</p>
				<p className="mt-1 text-sm font-medium">
					Status: {expired ? "Abgelaufen" : AGREEMENT_STATUS_LABEL[a.status]}
					{a.terminationEffective && ` · gekündigt zum ${formatDate(a.terminationEffective)}`}
				</p>
			</div>

			{sp.angefragt && (
				<p
					role="status"
					className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-900 dark:border-green-900 dark:bg-green-950 dark:text-green-100"
				>
					Deine Anfrage ist beim Anbieter. Er hat bis{" "}
					{requestDeadline(a).toLocaleString("de-DE", { timeZone: "Europe/Berlin" })} Zeit zu antworten.
				</p>
			)}
			{sp.fehler && (
				<p
					role="alert"
					className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-100"
				>
					{sp.fehler}
				</p>
			)}
			{sp.abgebrochen && a.status !== "concluded" && (
				<p className="text-sm text-muted-foreground">
					Die Zahlung wurde abgebrochen. Du kannst die Anfrage erneut annehmen.
				</p>
			)}

			{a.message && (
				<p className="rounded-md bg-neutral-50 p-3 text-sm dark:bg-neutral-900">Nachricht: {a.message}</p>
			)}

			{mine && open && (
				<div className="grid gap-3 rounded-lg border p-4">
					<p className="font-semibold">Anfrage beantworten</p>
					<p className="text-sm">
						Läuft ab am {requestDeadline(a).toLocaleString("de-DE", { timeZone: "Europe/Berlin" })}. Mit der
						Annahme ist der Vertrag unten geschlossen.
						{a.fee > 0
							? ` Dafür zahlst du Vertragsmarkt eine Gebühr von ${formatEuro(a.fee)} (5 % von ${formatEuro(a.value)}).`
							: " Für diesen Vertrag fällt keine Gebühr an."}
					</p>
					<form action={acceptAction} className="grid gap-3">
						<input type="hidden" name="id" value={a.id} />
						{a.fee > 0 && (
							<label className="flex items-start gap-2 text-sm">
								<input type="checkbox" name="waiver" className="mt-0.5 h-4 w-4" required />
								<span>
									Ich verlange ausdrücklich, dass Vertragsmarkt vor Ablauf der Widerrufsfrist tätig wird und
									den Vertrag sofort zustande bringt. Mir ist bekannt, dass mein Widerrufsrecht für die Gebühr
									damit mit dem Vertragsschluss erlischt.
								</span>
							</label>
						)}
						<div className="flex flex-wrap gap-2">
							<Button type="submit">
								{a.fee > 0
									? `Annehmen und ${formatEuro(a.fee)} zahlungspflichtig bezahlen`
									: "Annehmen und Vertrag schließen"}
							</Button>
						</div>
					</form>
					<form action={declineAction}>
						<input type="hidden" name="id" value={a.id} />
						<Button type="submit" variant="outline" size="sm">
							Ablehnen
						</Button>
					</form>
				</div>
			)}

			{!mine && open && (
				<form action={withdrawAction}>
					<input type="hidden" name="id" value={a.id} />
					<Button type="submit" variant="outline" size="sm">
						Anfrage zurückziehen
					</Button>
				</form>
			)}

			{a.status === "concluded" && monthly && !a.terminatedAt && wouldEnd && (
				<details className="rounded-lg border p-4 text-sm">
					<summary className="cursor-pointer font-medium">Vertrag kündigen</summary>
					<form action={terminateAction} className="mt-3 grid gap-2">
						<input type="hidden" name="id" value={a.id} />
						<p>Bei einer Kündigung heute endet der Vertrag am {formatDate(wouldEnd)}.</p>
						<label className="flex items-start gap-2">
							<input type="checkbox" name="confirm" className="mt-0.5 h-4 w-4" />
							<span>Ich kündige diesen Vertrag ordentlich zum {formatDate(wouldEnd)}.</span>
						</label>
						<Button type="submit" variant="outline" size="sm" className="justify-self-start">
							Jetzt kündigen
						</Button>
					</form>
				</details>
			)}

			<div className="rounded-lg border p-4">
				<div className="mb-3 flex flex-wrap items-center justify-between gap-2 print:hidden">
					<h2 className="font-semibold">
						{a.status === "concluded" ? "Vertrag" : "Angefragter Vertragstext"}
					</h2>
					{a.status === "concluded" && <PrintButton />}
				</div>
				<pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{a.document ?? a.terms}</pre>
				{a.documentHash && (
					<p className="mt-4 break-all text-xs text-muted-foreground">
						Prüfsumme (SHA-256): {a.documentHash}
					</p>
				)}
			</div>
		</section>
	);
}
