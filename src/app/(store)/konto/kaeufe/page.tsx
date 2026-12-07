import { requireUser } from "@/lib/current-user";
import {
	categoryOf,
	currentRemainingMonths,
	formatEuro,
	listPurchases,
	offerCosts,
	transferInfo,
} from "@/lib/marketplace";
import { YnsLink } from "@/ui/yns-link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Meine Käufe · Vertragsmarkt" };

export default async function PurchasesPage() {
	const user = await requireUser("/konto/kaeufe");
	const purchases = await listPurchases(user.id);

	return (
		<section>
			<h1 className="text-2xl font-bold">Meine Käufe</h1>
			{purchases.length === 0 ? (
				<p className="mt-6 text-neutral-600 dark:text-neutral-400">
					Du hast noch keinen Vertrag gekauft.{" "}
					<YnsLink href="/marktplatz" className="underline">
						Zum Marktplatz
					</YnsLink>
				</p>
			) : (
				<ul className="mt-6 grid gap-3">
					{purchases.map((c) => {
						const info = transferInfo(c);
						const remaining = currentRemainingMonths(c);
						const costs = offerCosts(c, remaining);
						return (
							<li key={c.id} className="rounded-lg border p-4">
								<p className="text-sm text-neutral-500 dark:text-neutral-400">{c.provider}</p>
								<p className="font-semibold">{c.tariff}</p>
								<p className="mt-1 text-sm tabular-nums text-neutral-700 dark:text-neutral-300">
									{formatEuro(c.price)} · gekauft{c.soldAt && ` am ${c.soldAt.toLocaleDateString("de-DE")}`}
								</p>
								{c.contractNumber && (
									<p className="mt-2 text-sm">
										{categoryOf(c.category).numberLabel}:{" "}
										<strong className="tabular-nums">{c.contractNumber}</strong>
									</p>
								)}
								<p className="mt-1 text-sm tabular-nums text-neutral-700 dark:text-neutral-300">
									Danach zahlst du {formatEuro(c.monthlyFee)} / Monat an {c.provider} (noch {remaining} Monate
									Restlaufzeit)
									{info.transferFee !== null &&
										` und einmalig ${formatEuro(costs.providerFee)} Übernahmegebühr`}
									.
								</p>
								{c.seller && (
									<p className="mt-3 rounded-md bg-neutral-50 dark:bg-neutral-900 p-3 text-sm">
										Verkäufer: <strong>{c.seller.name}</strong> (
										<a className="underline" href={`mailto:${c.seller.email}`}>
											{c.seller.email}
										</a>
										). Der Verkäufer schreibt den Vertrag auf dich um.
									</p>
								)}
								<p className="mt-3 text-sm">
									{info.buyerSteps}
									{info.transferUrl && (
										<>
											{" "}
											<a
												href={info.transferUrl}
												target="_blank"
												rel="noopener noreferrer"
												className="font-medium underline"
											>
												{info.transferLabel}
											</a>
										</>
									)}
								</p>
							</li>
						);
					})}
				</ul>
			)}
		</section>
	);
}
