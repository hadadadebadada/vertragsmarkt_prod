import { deleteOfferAction, setOfferStatusAction } from "@/actions/offer-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/current-user";
import { OFFER_STATUS_LABEL, OFFER_TYPES, isExpired, listOwnOffers, priceText } from "@/lib/offers";
import { YnsLink } from "@/ui/yns-link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Meine Angebote · Vertragsmarkt" };

const MESSAGES: Record<string, string> = {
	gesperrt: "Dieses Angebot ist vergeben oder gesperrt und kann nicht geändert werden.",
	angefragt:
		"Zu diesem Angebot gibt es Anfragen oder Verträge, deshalb kann es nicht gelöscht werden. Nimm es offline.",
};

export default async function OwnOffersPage(props: {
	searchParams: Promise<{ online?: string; gespeichert?: string; geloescht?: string; fehler?: string }>;
}) {
	const sp = await props.searchParams;
	const user = await requireUser("/konto/angebote");
	const list = await listOwnOffers(user.id);

	return (
		<section>
			<div className="flex flex-wrap items-center justify-between gap-4">
				<h1 className="text-2xl font-bold">Meine Angebote</h1>
				<Button asChild>
					<YnsLink href="/konto/angebote/neu">Vertrag erstellen</YnsLink>
				</Button>
			</div>
			{(sp.online || sp.gespeichert || sp.geloescht) && (
				<p
					role="status"
					className="mt-4 rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-900 dark:border-green-900 dark:bg-green-950 dark:text-green-100"
				>
					{sp.online
						? "Dein Angebot ist jetzt online."
						: sp.geloescht
							? "Dein Angebot wurde gelöscht."
							: "Gespeichert."}
				</p>
			)}
			{sp.fehler && MESSAGES[sp.fehler] && (
				<p
					role="alert"
					className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-100"
				>
					{MESSAGES[sp.fehler]}
				</p>
			)}
			{list.length === 0 ? (
				<div className="mt-8 rounded-lg border border-dashed p-8 text-center">
					<p className="font-medium">Du hast noch keine eigenen Verträge angeboten.</p>
					<p className="mt-1 text-sm text-muted-foreground">
						Vermiete, verkaufe, tausche, verleihe oder biete eine Leistung an.{" "}
						<YnsLink href="/vertrag-erstellen" className="underline">
							So funktioniert es
						</YnsLink>
					</p>
				</div>
			) : (
				<ul className="mt-6 grid gap-3">
					{list.map((o) => {
						const open = o.agreements.filter((a) => a.status === "requested" && !isExpired(a)).length;
						const editable = o.status === "draft" || o.status === "active";
						return (
							<li key={o.id} className="rounded-lg border p-4">
								<div className="flex flex-wrap items-start justify-between gap-3">
									<div>
										<p className="text-sm text-muted-foreground">{OFFER_TYPES[o.type].label}</p>
										<p className="font-semibold">{o.title}</p>
										<p className="text-sm tabular-nums">{priceText(o)}</p>
										{open > 0 && (
											<YnsLink href="/konto/abschluesse" className="text-sm font-medium underline">
												{open} offene {open === 1 ? "Anfrage" : "Anfragen"}
											</YnsLink>
										)}
										{o.blockedReason && (
											<p className="mt-1 text-sm text-destructive">Gesperrt: {o.blockedReason}</p>
										)}
									</div>
									<Badge variant={o.status === "active" ? "default" : "secondary"}>
										{OFFER_STATUS_LABEL[o.status]}
									</Badge>
								</div>
								<div className="mt-3 flex flex-wrap gap-2">
									{editable && (
										<Button asChild size="sm" variant="outline">
											<YnsLink href={`/konto/angebote/${o.id}`}>Bearbeiten</YnsLink>
										</Button>
									)}
									<Button asChild size="sm" variant="outline">
										<YnsLink href={`/angebote/${o.id}`}>Ansehen</YnsLink>
									</Button>
									{editable && (
										<form action={setOfferStatusAction}>
											<input type="hidden" name="id" value={o.id} />
											<input type="hidden" name="status" value={o.status === "active" ? "draft" : "active"} />
											<Button size="sm" variant="outline" type="submit">
												{o.status === "active" ? "Offline nehmen" : "Veröffentlichen"}
											</Button>
										</form>
									)}
									{o.agreements.length === 0 && (
										<form action={deleteOfferAction}>
											<input type="hidden" name="id" value={o.id} />
											<Button size="sm" variant="ghost" type="submit" className="text-destructive">
												Löschen
											</Button>
										</form>
									)}
								</div>
							</li>
						);
					})}
				</ul>
			)}
		</section>
	);
}
