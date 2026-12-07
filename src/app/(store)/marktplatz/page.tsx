import { publicUrl } from "@/env.mjs";
import {
	MARKET_SORTS,
	type MarketSort,
	isCategory,
	listMarketContracts,
	parseEuroToCents,
} from "@/lib/marketplace";
import { ContractGrid } from "@/ui/marketplace/contract-card";
import { MarketFilter, type MarketQuery } from "@/ui/marketplace/market-filter";
import { YnsLink } from "@/ui/yns-link";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
	title: "Marktplatz · Vertragsmarkt",
	description: "Laufende Verträge von privat übernehmen: Mobilfunk, Fitness, Freizeit, Zeitung und mehr.",
	alternates: { canonical: `${publicUrl}/marktplatz` },
};

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export default async function MarketplacePage(props: {
	searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
	const params = await props.searchParams;
	const category = first(params.kategorie);
	const sort = first(params.sort);
	const maxPrice = parseEuroToCents(first(params.bis));
	const query: MarketQuery = {
		category: isCategory(category) ? category : undefined,
		q: first(params.q)?.trim().slice(0, 80) || undefined,
		maxPrice: maxPrice ?? undefined,
		sort: sort && sort in MARKET_SORTS ? (sort as MarketSort) : undefined,
	};
	const filtered = !!(query.category || query.q || query.maxPrice !== undefined);
	const list = await listMarketContracts(query);

	return (
		<main className="pb-8">
			<div className="flex flex-wrap items-end justify-between gap-4">
				<div>
					<h1 className="text-3xl font-bold leading-none tracking-tight">Marktplatz</h1>
					<p className="mt-2 text-neutral-600 dark:text-neutral-400">
						Laufende Verträge, direkt von privat angeboten: Mobilfunk, Fitness, Freizeit, Zeitung und mehr.
					</p>
				</div>
				<YnsLink
					href="/verkaufen"
					className="inline-flex h-10 items-center rounded-full border border-black dark:border-neutral-300 px-6 font-medium"
				>
					Eigenen Vertrag verkaufen
				</YnsLink>
			</div>

			<MarketFilter query={query} />

			{list.length === 0 ? (
				<p className="mt-8 text-neutral-600 dark:text-neutral-400">
					{filtered ? (
						<>
							Keine Verträge gefunden.{" "}
							<YnsLink href="/marktplatz" className="underline">
								Filter zurücksetzen
							</YnsLink>
						</>
					) : (
						"Aktuell sind keine Verträge im Angebot. Schau bald wieder vorbei!"
					)}
				</p>
			) : (
				<>
					<p className="mt-6 text-sm text-neutral-600 dark:text-neutral-400" aria-live="polite">
						{list.length} {list.length === 1 ? "Vertrag" : "Verträge"}
					</p>
					<ContractGrid contracts={list} />
				</>
			)}
		</main>
	);
}
