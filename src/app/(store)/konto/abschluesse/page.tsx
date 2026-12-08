import { Badge } from "@/components/ui/badge";
import { requireUser } from "@/lib/current-user";
import { AGREEMENT_STATUS_LABEL, OFFER_TYPES, formatDate, isExpired, listAgreements } from "@/lib/offers";
import { YnsLink } from "@/ui/yns-link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Anfragen & Verträge · Vertragsmarkt" };

export default async function AgreementsPage() {
	const user = await requireUser("/konto/abschluesse");
	const list = await listAgreements(user.id);

	return (
		<section>
			<h1 className="text-2xl font-bold">Anfragen & Verträge</h1>
			<p className="mt-2 text-sm text-muted-foreground">
				Verträge aus eigenen Angeboten, als Anbieter und als Interessent.
			</p>
			{list.length === 0 ? (
				<p className="mt-8 rounded-lg border border-dashed p-8 text-center">
					Noch keine Anfragen oder Verträge.
				</p>
			) : (
				<ul className="mt-6 grid gap-3">
					{list.map((a) => {
						const mine = a.providerId === user.id;
						const other = mine ? a.customer : a.provider;
						const status = isExpired(a) ? "Abgelaufen" : AGREEMENT_STATUS_LABEL[a.status];
						const todo = mine && a.status === "requested" && !isExpired(a);
						return (
							<li key={a.id}>
								<YnsLink
									href={`/konto/abschluesse/${a.id}`}
									className="block rounded-lg border p-4 hover:bg-neutral-50 dark:hover:bg-neutral-900"
								>
									<div className="flex flex-wrap items-start justify-between gap-3">
										<div>
											<p className="text-sm text-muted-foreground">
												{OFFER_TYPES[a.offer.type].contract} · {a.number} ·{" "}
												{mine ? "du bietest an" : "du hast angefragt"}
											</p>
											<p className="font-semibold">{a.offer.title}</p>
											<p className="text-sm">mit {other.name}</p>
											{a.terminationEffective && (
												<p className="text-sm">Gekündigt zum {formatDate(a.terminationEffective)}</p>
											)}
										</div>
										<Badge variant={todo ? "default" : "secondary"}>{todo ? "Antwort nötig" : status}</Badge>
									</div>
								</YnsLink>
							</li>
						);
					})}
				</ul>
			)}
		</section>
	);
}
