import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	OFFER_TYPES,
	OFFER_TYPE_KEYS,
	type OfferSort,
	type OfferType,
	isOfferType,
	listOffers,
} from "@/lib/offers";
import { OfferCard } from "@/ui/offers/offer-card";
import { YnsLink } from "@/ui/yns-link";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
	title: "Angebote · Vertragsmarkt",
	description: "Mieten, kaufen, tauschen, leihen und Dienstleistungen buchen, direkt von Privatpersonen.",
};

const SORTS: Record<OfferSort, string> = {
	neu: "Neueste zuerst",
	"preis-auf": "Preis aufsteigend",
	"preis-ab": "Preis absteigend",
};

export default async function OffersPage(props: {
	searchParams: Promise<{ art?: string; q?: string; sort?: string }>;
}) {
	const { art, q, sort } = await props.searchParams;
	const type: OfferType | undefined = isOfferType(art) ? art : undefined;
	const order = (sort && sort in SORTS ? sort : "neu") as OfferSort;
	const list = await listOffers({ type, q, sort: order });
	const link = (t?: OfferType) => `/angebote${t ? `?art=${t}` : ""}`;
	const pill = (on: boolean) =>
		`rounded-full border px-4 py-1.5 text-sm ${on ? "border-neutral-900 bg-neutral-900 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-900" : "hover:border-neutral-400"}`;

	return (
		<section className="pb-12 pt-4">
			<div className="flex flex-wrap items-end justify-between gap-4">
				<div>
					<h1 className="text-3xl font-bold">Angebote</h1>
					<p className="mt-2 text-muted-foreground">
						Verträge, die Privatpersonen selbst anbieten: mieten, kaufen, tauschen, leihen, Leistungen buchen.
					</p>
				</div>
				<Button asChild variant="outline" className="rounded-full">
					<YnsLink href="/vertrag-erstellen">Eigenen Vertrag anbieten</YnsLink>
				</Button>
			</div>
			<nav aria-label="Vertragsarten" className="mt-6 flex flex-wrap gap-2">
				<YnsLink href={link()} className={pill(!type)}>
					Alle
				</YnsLink>
				{OFFER_TYPE_KEYS.map((k) => (
					<YnsLink key={k} href={link(k)} className={pill(type === k)}>
						{OFFER_TYPES[k].label}
					</YnsLink>
				))}
			</nav>
			<form action="/angebote" className="mt-4 flex flex-wrap items-end gap-3">
				{type && <input type="hidden" name="art" value={type} />}
				<label className="grid flex-1 gap-1 text-sm sm:min-w-56">
					<span className="font-medium">Suche</span>
					<Input name="q" defaultValue={q} placeholder="Was oder wo?" />
				</label>
				<label className="grid gap-1 text-sm">
					<span className="font-medium">Sortieren</span>
					<select
						name="sort"
						defaultValue={order}
						className="h-9 rounded-md border border-input bg-transparent px-3"
					>
						{Object.entries(SORTS).map(([k, label]) => (
							<option key={k} value={k}>
								{label}
							</option>
						))}
					</select>
				</label>
				<Button type="submit">Filtern</Button>
			</form>
			<p className="mt-6 text-sm text-muted-foreground" aria-live="polite">
				{list.length} {list.length === 1 ? "Angebot" : "Angebote"}
			</p>
			{list.length === 0 ? (
				<p className="mt-8 rounded-lg border border-dashed p-8 text-center">Noch keine passenden Angebote.</p>
			) : (
				<ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{list.map((o) => (
						<li key={o.id}>
							<OfferCard offer={o} />
						</li>
					))}
				</ul>
			)}
			<p className="mt-10 text-xs text-muted-foreground">
				Reihenfolge: nach Datum der Veröffentlichung oder nach Preis, wie oben gewählt. Es gibt keine bezahlte
				Platzierung. Alle Anbieter haben erklärt, als Privatpersonen zu handeln.
			</p>
		</section>
	);
}
