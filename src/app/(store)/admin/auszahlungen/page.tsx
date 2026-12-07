import { markPayoutPaidAction } from "@/actions/contract-actions";
import { Button } from "@/components/ui/button";
import { PAYOUT_METHOD_LABEL, formatEuro, listPendingPayouts, sellerPayout } from "@/lib/marketplace";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Auszahlungen · Admin" };

// Admin only, enforced in middleware.ts
export default async function AdminPayoutsPage() {
	const pending = await listPendingPayouts();
	const total = pending.reduce((sum, s) => sum + sellerPayout(s.amount), 0);

	return (
		<section className="py-10">
			<h1 className="text-2xl font-bold">Offene Auszahlungen</h1>
			<p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
				Der Käufer hat Vertragsmarkt bezahlt. Überweise dem Verkäufer seinen Anteil und markiere die
				Auszahlung danach als erledigt. Offen: {pending.length} · {formatEuro(total)}
			</p>

			{pending.length === 0 ? (
				<p className="mt-8 rounded-lg border border-dashed p-8 text-center">Keine offenen Auszahlungen.</p>
			) : (
				<ul className="mt-6 grid gap-3">
					{pending.map((sale) => {
						const { seller } = sale;
						const amount = sellerPayout(sale.amount);
						return (
							<li key={sale.id} className="rounded-lg border p-4">
								<div className="flex flex-wrap items-start justify-between gap-3">
									<div>
										<p className="text-sm text-neutral-500 dark:text-neutral-400">
											{sale.contract.provider} {sale.contract.tariff} · bezahlt am{" "}
											{sale.paidAt?.toLocaleDateString("de-DE")}
										</p>
										<p className="mt-1 text-lg font-semibold tabular-nums">{formatEuro(amount)}</p>
										<p className="text-sm text-neutral-600 dark:text-neutral-400 tabular-nums">
											Preis {formatEuro(sale.amount)} − Gebühr {formatEuro(sale.fee)}
										</p>
									</div>
									<form action={markPayoutPaidAction}>
										<input type="hidden" name="id" value={sale.id} />
										<Button type="submit" size="sm">
											Als ausgezahlt markieren
										</Button>
									</form>
								</div>
								<dl className="mt-3 grid gap-x-6 gap-y-1 rounded-md bg-neutral-50 dark:bg-neutral-900 p-3 text-sm sm:grid-cols-[auto,1fr]">
									<dt className="text-neutral-500 dark:text-neutral-400">Verkäufer</dt>
									<dd>
										{seller.name} ({seller.email})
									</dd>
									{seller.payoutMethod === "iban" ? (
										<>
											<dt className="text-neutral-500 dark:text-neutral-400">{PAYOUT_METHOD_LABEL.iban}</dt>
											<dd className="select-all">
												{seller.payoutHolder} · {seller.payoutIban}
											</dd>
										</>
									) : seller.payoutMethod === "paypal" ? (
										<>
											<dt className="text-neutral-500 dark:text-neutral-400">{PAYOUT_METHOD_LABEL.paypal}</dt>
											<dd className="select-all">{seller.payoutPaypalEmail}</dd>
										</>
									) : (
										<>
											<dt className="text-neutral-500 dark:text-neutral-400">Auszahlung</dt>
											<dd className="text-destructive">Keine Auszahlungsdaten hinterlegt</dd>
										</>
									)}
									<dt className="text-neutral-500 dark:text-neutral-400">Verwendungszweck</dt>
									<dd className="select-all">Vertragsmarkt Verkauf {sale.id.slice(0, 8)}</dd>
								</dl>
							</li>
						);
					})}
				</ul>
			)}
		</section>
	);
}
