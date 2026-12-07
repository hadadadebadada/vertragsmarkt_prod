import { requireUser } from "@/lib/current-user";
import { PAYOUT_METHOD_LABEL, PLATFORM_FEE_PERCENT, hasPayoutDetails, maskIban } from "@/lib/marketplace";
import { PayoutForm } from "@/ui/marketplace/payout-form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Auszahlung · Vertragsmarkt" };

export default async function PayoutPage(props: {
	searchParams: Promise<{ vertrag?: string; gespeichert?: string }>;
}) {
	const { vertrag, gespeichert } = await props.searchParams;
	const user = await requireUser("/konto/auszahlung");
	const ready = hasPayoutDetails(user);

	return (
		<section className="max-w-2xl">
			<h1 className="text-2xl font-bold">Auszahlung</h1>
			<p className="mt-4 text-neutral-700 dark:text-neutral-300">
				Der Käufer bezahlt den Kaufpreis an Vertragsmarkt. Wir überweisen dir deinen Anteil, sobald der
				Verkauf abgeschlossen ist. Sag uns dafür einfach, ob wir dir das Geld per Banküberweisung oder per
				PayPal schicken sollen – ein Stripe-Konto brauchst du nicht.
			</p>
			<ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-neutral-700 dark:text-neutral-300">
				<li>Verträge einstellen ist kostenlos.</li>
				<li>Bei einem Verkauf behalten wir {PLATFORM_FEE_PERCENT}&nbsp;% vom Verkaufspreis ein.</li>
				<li>Den Rest überweist Vertragsmarkt an dich.</li>
			</ul>

			{gespeichert && (
				<p
					role="status"
					className="mt-4 rounded-md border border-green-200 dark:border-green-900 bg-green-50 dark:bg-green-950 p-3 text-sm text-green-900 dark:text-green-100"
				>
					Deine Auszahlungsdaten wurden gespeichert.
				</p>
			)}
			{vertrag && !ready && (
				<p className="mt-4 rounded-md border p-3 text-sm">
					Dein Vertrag wurde als Entwurf gespeichert. Sobald du deine Auszahlungsdaten hinterlegt hast, geht
					er automatisch online.
				</p>
			)}
			{ready && user.payoutMethod && (
				<p className="mt-4 rounded-md border p-3 text-sm">
					Aktuell zahlen wir dich aus per <strong>{PAYOUT_METHOD_LABEL[user.payoutMethod]}</strong>:{" "}
					{user.payoutMethod === "iban" && user.payoutIban
						? `${user.payoutHolder}, ${maskIban(user.payoutIban)}`
						: user.payoutPaypalEmail}
				</p>
			)}

			<PayoutForm
				key={user.payoutMethod ?? "new"}
				contractId={ready ? undefined : vertrag}
				initial={{
					method: user.payoutMethod ?? undefined,
					holder: user.payoutHolder ?? "",
					iban: user.payoutIban ?? "",
					paypalEmail: user.payoutPaypalEmail ?? "",
				}}
			/>
		</section>
	);
}
