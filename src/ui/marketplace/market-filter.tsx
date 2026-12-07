import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	CATEGORIES,
	CATEGORY_KEYS,
	type CategoryKey,
	MARKET_SORTS,
	type MarketSort,
	centsToInput,
} from "@/lib/marketplace-shared";
import { YnsLink } from "@/ui/yns-link";

export type MarketQuery = { category?: CategoryKey; q?: string; maxPrice?: number; sort?: MarketSort };

const href = (query: MarketQuery) => {
	const params = new URLSearchParams();
	if (query.category) params.set("kategorie", query.category);
	if (query.q) params.set("q", query.q);
	if (query.maxPrice !== undefined) params.set("bis", centsToInput(query.maxPrice));
	if (query.sort && query.sort !== "neu") params.set("sort", query.sort);
	const qs = params.toString();
	return `/marktplatz${qs ? `?${qs}` : ""}`;
};

/** Filters live in the URL (plain GET form and links), so results can be shared and need no JavaScript. */
export function MarketFilter({ query }: { query: MarketQuery }) {
	const active = !!(query.category || query.q || query.maxPrice !== undefined);
	const pill = (selected: boolean) =>
		`rounded-full border px-4 py-1.5 text-sm transition-colors ${
			selected
				? "border-neutral-900 dark:border-neutral-100 bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900"
				: "hover:border-neutral-400"
		}`;

	return (
		<div className="mt-6 grid gap-4">
			<nav aria-label="Kategorien" className="flex flex-wrap gap-2">
				<YnsLink href={href({ ...query, category: undefined })} className={pill(!query.category)}>
					Alle
				</YnsLink>
				{CATEGORY_KEYS.map((key) => (
					<YnsLink
						key={key}
						href={href({ ...query, category: key })}
						className={pill(query.category === key)}
					>
						{CATEGORIES[key].label}
					</YnsLink>
				))}
			</nav>

			<form action="/marktplatz" className="flex flex-wrap items-end gap-3">
				{query.category && <input type="hidden" name="kategorie" value={query.category} />}
				<label className="grid flex-1 gap-1 text-sm sm:min-w-56">
					<span className="font-medium">Suche</span>
					<Input name="q" defaultValue={query.q} placeholder="Anbieter, Vertrag oder Ort" />
				</label>
				<label className="grid gap-1 text-sm">
					<span className="font-medium">Preis bis (€)</span>
					<Input
						name="bis"
						inputMode="decimal"
						className="w-28"
						defaultValue={query.maxPrice !== undefined ? centsToInput(query.maxPrice) : ""}
						placeholder="z. B. 100"
					/>
				</label>
				<label className="grid gap-1 text-sm">
					<span className="font-medium">Sortieren</span>
					<select
						name="sort"
						defaultValue={query.sort ?? "neu"}
						className="h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-sm"
					>
						{(Object.keys(MARKET_SORTS) as MarketSort[]).map((key) => (
							<option key={key} value={key}>
								{MARKET_SORTS[key]}
							</option>
						))}
					</select>
				</label>
				<Button type="submit">Filtern</Button>
				{active && (
					<YnsLink href="/marktplatz" className="pb-2 text-sm underline">
						Zurücksetzen
					</YnsLink>
				)}
			</form>
		</div>
	);
}
