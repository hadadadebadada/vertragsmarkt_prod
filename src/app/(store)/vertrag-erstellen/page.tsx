import {
	EXCLUDED_AREAS,
	MIN_FEE_CENTS,
	OFFER_FEE_PERCENT,
	OFFER_TYPES,
	OFFER_TYPE_KEYS,
	REQUEST_DAYS,
} from "@/lib/offers-shared";
import { YnsLink } from "@/ui/yns-link";
import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "Eigenen Vertrag erstellen · Vertragsmarkt",
	description:
		"Vermiete, verkaufe, tausche, verleihe oder biete Leistungen an, mit fertigen Vertragsvorlagen.",
};

const STEPS = [
	"Du wählst die Vertragsart und beschreibst dein Angebot. Den Vertragstext stellen wir aus festen Vorlagen zusammen.",
	"Interessenten sehen den vollständigen Vertrag und senden dir eine verbindliche Anfrage.",
	`Du nimmst innerhalb von ${REQUEST_DAYS} Tagen an oder lehnst ab. Mit der Annahme ist der Vertrag geschlossen.`,
	"Beide erhalten den Vertrag per E-Mail und im Konto. Zahlungen laufen direkt zwischen euch.",
];

export default function CreateContractPage() {
	return (
		<main className="grid gap-10 pb-12 pt-4">
			<section className="rounded bg-neutral-100 px-8 py-10 dark:bg-neutral-800 sm:px-16">
				<h1 className="max-w-2xl text-3xl font-bold md:text-4xl">
					Deine Leistung. Dein Preis. Dein Vertrag.
				</h1>
				<p className="mt-4 max-w-xl text-neutral-700 dark:text-neutral-300">
					Vermiete Dinge, die du besitzt, verkaufe oder tausche sie, oder biete deine Fähigkeiten an.
					Einstellen ist kostenlos. Erst wenn ein Vertrag zustande kommt, zahlst du {OFFER_FEE_PERCENT}&nbsp;%
					des Vertragswerts.
				</p>
				<div className="mt-6 flex flex-wrap gap-3">
					<YnsLink
						href="/konto/angebote/neu"
						className="inline-flex h-10 items-center rounded-full bg-neutral-900 px-6 font-medium text-neutral-50 dark:bg-neutral-100 dark:text-neutral-900"
					>
						Vertrag erstellen
					</YnsLink>
					<YnsLink
						href="/angebote"
						className="inline-flex h-10 items-center rounded-full border border-black px-6 font-medium dark:border-neutral-300"
					>
						Angebote ansehen
					</YnsLink>
				</div>
			</section>

			<section>
				<h2 className="text-2xl font-bold">Welche Verträge?</h2>
				<ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
					{OFFER_TYPE_KEYS.map((k) => (
						<li key={k} className="rounded-lg border p-4">
							<p className="font-semibold">{OFFER_TYPES[k].label}</p>
							<p className="text-sm text-muted-foreground">{OFFER_TYPES[k].examples}</p>
							<p className="mt-1 text-xs text-muted-foreground">
								{OFFER_TYPES[k].contract}, {OFFER_TYPES[k].law}
							</p>
						</li>
					))}
				</ul>
			</section>

			<section>
				<h2 className="text-2xl font-bold">So funktioniert es</h2>
				<ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
					{STEPS.map((s, i) => (
						<li key={s} className="rounded-lg border p-4 text-sm">
							<p className="font-semibold text-muted-foreground">Schritt {i + 1}</p>
							<p className="mt-1">{s}</p>
						</li>
					))}
				</ol>
			</section>

			<section className="grid gap-6 md:grid-cols-2">
				<div>
					<h2 className="text-2xl font-bold">Gut zu wissen</h2>
					<ul className="mt-4 list-disc space-y-2 pl-5 text-sm">
						<li>Derzeit nur für Privatpersonen ab 18 Jahren. Gewerbliche Anbieter sind nicht zugelassen.</li>
						<li>
							Gebühr: {OFFER_FEE_PERCENT}&nbsp;% des Vertragswerts, mindestens{" "}
							{(MIN_FEE_CENTS / 100).toFixed(2).replace(".", ",")}&nbsp;€, bei Monatsverträgen bezogen auf die
							Mindestlaufzeit. Leihe und Tausch sind kostenlos.
						</li>
						<li>
							Für Verkäufe und Dienstleistungen müssen wir Name, Anschrift, Geburtsdatum, Steuer-ID und deine
							Einnahmen jährlich an das Bundeszentralamt für Steuern melden (PStTG). Ob du Einnahmen
							versteuern musst, klärst du selbst.
						</li>
						<li>
							Wer regelmäßig und auf Gewinn ausgerichtet anbietet, kann gewerblich tätig sein. Das musst du
							selbst prüfen.
						</li>
						<li>Vertragsmarkt ist nicht Vertragspartei und berät nicht rechtlich.</li>
					</ul>
				</div>
				<div>
					<h2 className="text-2xl font-bold">Nicht erlaubt</h2>
					<ul className="mt-4 list-disc space-y-1 pl-5 text-sm">
						{EXCLUDED_AREAS.map((a) => (
							<li key={a.label}>{a.label}</li>
						))}
					</ul>
				</div>
			</section>
		</main>
	);
}
