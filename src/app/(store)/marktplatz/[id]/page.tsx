import { getSession } from "@/lib/auth";
import {
	categoryOf,
	currentRemainingMonths,
	formatEuro,
	getMarketContract,
	imageUrl,
	isReserved,
	maskContractNumber,
	offerCosts,
	transferInfo,
} from "@/lib/marketplace";
import { Markdown } from "@/ui/markdown";
import { BuyButton } from "@/ui/marketplace/buy-button";
import { InfoDot } from "@/ui/marketplace/info-dot";
import { ReportForm } from "@/ui/report-form";
import { YnsLink } from "@/ui/yns-link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: { params: Promise<{ id: string }> }): Promise<Metadata> {
	const contract = await getMarketContract((await props.params).id);
	if (!contract || contract.status === "draft") return {};
	return {
		title: `${contract.provider} ${contract.tariff} übernehmen · Vertragsmarkt`,
		description: `${contract.provider} ${contract.tariff}: ${formatEuro(contract.monthlyFee)} / Monat, noch ${currentRemainingMonths(contract)} Monate.`,
	};
}

export default async function MarketContractPage(props: {
	params: Promise<{ id: string }>;
	searchParams: Promise<{ abgebrochen?: string }>;
}) {
	const [{ id }, { abgebrochen }, session] = await Promise.all([
		props.params,
		props.searchParams,
		getSession(),
	]);
	const contract = await getMarketContract(id);
	const isOwner = !!contract && session?.user.id === contract.sellerId;
	// Drafts are only visible to their owner
	if (!contract || (contract.status === "draft" && !isOwner)) notFound();

	const reserved = contract.status === "active" && isReserved(contract);
	const remaining = currentRemainingMonths(contract);
	const expired = contract.status === "active" && remaining < 1;
	const info = transferInfo(contract);
	const costs = offerCosts(contract, remaining);
	const category = categoryOf(contract.category);
	const isMobile = contract.category === "mobilfunk";
	const showNumber = contract.showContractNumber && !!contract.contractNumber;

	return (
		<article className="grid gap-8 pb-12 pt-4 lg:grid-cols-12">
			<div className="lg:col-span-7">
				<YnsLink
					href="/marktplatz"
					className="text-sm text-neutral-500 dark:text-neutral-400 hover:underline"
				>
					← Marktplatz
				</YnsLink>
				<p className="mt-4 text-sm font-medium text-neutral-500 dark:text-neutral-400">
					{category.label} · {contract.provider}
				</p>
				<h1 className="text-3xl font-bold leading-tight tracking-tight">{contract.tariff}</h1>

				{contract.images.length > 0 && (
					<div className="mt-6 grid gap-2">
						<a href={imageUrl(contract.images[0] as string)} target="_blank" rel="noopener noreferrer">
							<img
								src={imageUrl(contract.images[0] as string)}
								alt={`${contract.provider} ${contract.tariff}`}
								className="aspect-[4/3] w-full rounded-lg border object-cover"
							/>
						</a>
						{contract.images.length > 1 && (
							<ul className="grid grid-cols-5 gap-2">
								{contract.images.slice(1).map((key) => (
									<li key={key}>
										<a href={imageUrl(key)} target="_blank" rel="noopener noreferrer">
											<img
												src={imageUrl(key)}
												alt=""
												className="aspect-square w-full rounded-md border object-cover"
											/>
										</a>
									</li>
								))}
							</ul>
						)}
					</div>
				)}

				<dl className="mt-6 grid grid-cols-[max-content,1fr] gap-x-8 gap-y-2">
					<dt className="font-medium">{isMobile ? "Grundgebühr" : "Kosten"}</dt>
					<dd className="tabular-nums">{formatEuro(contract.monthlyFee)} / Monat</dd>
					<dt className="font-medium">Restlaufzeit</dt>
					<dd>
						{remaining} {remaining === 1 ? "Monat" : "Monate"}
						<InfoDot label="Wie wird die Restlaufzeit berechnet?">
							Die Restlaufzeit wird automatisch im Lauf der Zeit berechnet: Der Verkäufer hat sie beim
							Einstellen angegeben, jeder Monat, den der Vertrag online ist, wird abgezogen. Hier siehst du
							immer den heutigen Stand.
						</InfoDot>
					</dd>
					{contract.city && (
						<>
							<dt className="font-medium">Ort</dt>
							<dd>{contract.city}</dd>
						</>
					)}
					{showNumber && (
						<>
							<dt className="font-medium">{category.numberLabel}</dt>
							<dd className="tabular-nums">{contract.contractNumber}</dd>
						</>
					)}
					{contract.dataVolume && (
						<>
							<dt className="font-medium">Datenvolumen</dt>
							<dd>{contract.dataVolume}</dd>
						</>
					)}
					<dt className="font-medium">Angeboten von</dt>
					<dd>{contract.seller.name}</dd>
				</dl>

				<section className="mt-8 rounded-lg bg-neutral-50 dark:bg-neutral-900 p-4 text-sm leading-relaxed text-neutral-800 dark:text-neutral-200">
					<h2 className="mb-2 text-base font-semibold">So läuft die Übernahme ab</h2>
					<p>
						{isMobile ? (
							<>
								Übernimm einen {contract.provider} {contract.tariff} Vertrag
								{contract.contractNumber &&
									` mit der Nummer ${showNumber ? contract.contractNumber : maskContractNumber(contract.contractNumber)}`}{" "}
								mit einer Restlaufzeit von {remaining} {remaining === 1 ? "Monat" : "Monaten"} für einen
								monatlichen Preis von {formatEuro(contract.monthlyFee)} durch eine offizielle
								Vertragsübertragung.
							</>
						) : (
							<>
								Übernimm den Vertrag „{contract.tariff}“ bei {contract.provider}
								{contract.city && ` (${contract.city})`} mit einer Restlaufzeit von {remaining}{" "}
								{remaining === 1 ? "Monat" : "Monaten"} für {formatEuro(contract.monthlyFee)} pro Monat durch
								eine Vertragsübernahme beim Anbieter.
							</>
						)}
					</p>
					<p className="mt-2">
						Nach dem Kauf erhältst du von uns{" "}
						{showNumber || !contract.contractNumber
							? "die"
							: `die vollständige ${category.numberLabel} und die`}{" "}
						Kontaktdaten des Verkäufers. {info.buyerSteps}
						{isMobile && ` Die Prüfung deiner Bonität erfolgt direkt durch ${contract.provider}.`}
					</p>
					{info.transferFee !== null && (
						<p className="mt-2">
							Für die Vertragsübernahme berechnet {contract.provider} eine einmalige Gebühr in Höhe von{" "}
							{formatEuro(info.transferFee)}.
						</p>
					)}
					{info.transferUrl && (
						<p className="mt-2">
							Weitere Informationen zur Vertragsübernahme findest du hier:{" "}
							<a
								href={info.transferUrl}
								target="_blank"
								rel="noopener noreferrer"
								className="font-medium underline"
							>
								{info.transferLabel}
							</a>
							.
						</p>
					)}
				</section>

				{contract.description && (
					<div className="prose mt-6 text-secondary-foreground">
						<Markdown source={contract.description} />
					</div>
				)}
				<div className="mt-6">
					<ReportForm targetType="vertrag" targetId={contract.id} />
				</div>
			</div>

			<aside className="grid content-start gap-4 rounded-2xl border bg-white dark:bg-background p-6 shadow-md lg:col-span-5">
				<h2 className="text-lg font-bold">
					Dein Angebot
					<InfoDot label="Was zahle ich wann und an wen?">
						Den Kaufpreis zahlst du jetzt an Vertragsmarkt. Die monatliche Grundgebühr und die einmalige
						Übernahmegebühr zahlst du nach der Übernahme direkt an {contract.provider}.
					</InfoDot>
				</h2>

				<div className="grid gap-1 text-sm tabular-nums">
					<p className="flex justify-between gap-4">
						<span>{isMobile ? "Tarif monatlich:" : "Kosten monatlich:"}</span>
						<span>{formatEuro(contract.monthlyFee)}</span>
					</p>
					<p className="flex justify-between gap-4">
						<span>Restlaufzeit:</span>
						<span>
							× {remaining} {remaining === 1 ? "Monat" : "Monate"}
						</span>
					</p>
				</div>

				<p className="flex items-baseline justify-between gap-4 border-y py-3 text-sm tabular-nums">
					<span>
						gesamt über {remaining} {remaining === 1 ? "Monat" : "Monate"}:
						<InfoDot label="Gesamtkosten der Grundgebühr">
							{remaining} × {formatEuro(contract.monthlyFee)} = {formatEuro(costs.overTerm)}, zahlbar
							monatlich an {contract.provider}.
						</InfoDot>
					</span>
					<span>{formatEuro(costs.overTerm)}</span>
				</p>

				<div className="grid gap-1 text-sm tabular-nums">
					<p className="flex justify-between gap-4">
						<span>Kaufpreis:</span>
						<span>{formatEuro(contract.price)}</span>
					</p>
					{info.transferFee !== null && (
						<p className="flex justify-between gap-4">
							<span>
								einmalige Übernahmegebühr {contract.provider}:
								<InfoDot label="Was ist die Übernahmegebühr?">
									Diese Gebühr berechnet {contract.provider} für die Vertragsübernahme, du zahlst sie direkt
									an den Anbieter (Stand Dezember 2026, laut Anbieter).
								</InfoDot>
							</span>
							<span>{formatEuro(costs.providerFee)}</span>
						</p>
					)}
				</div>

				<p className="flex items-baseline justify-between gap-4 border-t pt-3 tabular-nums">
					<span className="font-bold">einmalig gesamt:</span>
					<span className="text-lg font-bold">{formatEuro(costs.oneTime)}</span>
				</p>

				{abgebrochen && contract.status === "active" && (
					<p className="text-sm text-neutral-600 dark:text-neutral-400">
						Die Zahlung wurde abgebrochen. Du kannst es jederzeit erneut versuchen.
					</p>
				)}

				{expired ? (
					<p className="rounded-md bg-neutral-100 dark:bg-neutral-800 p-3 font-medium">
						Die Laufzeit dieses Vertrags ist abgelaufen.
					</p>
				) : contract.status === "sold" ? (
					<p className="rounded-md bg-neutral-100 dark:bg-neutral-800 p-3 font-medium">
						Dieser Vertrag wurde bereits verkauft.
					</p>
				) : isOwner ? (
					<p className="rounded-md bg-neutral-100 dark:bg-neutral-800 p-3 text-sm">
						Das ist dein eigener Vertrag.{" "}
						<YnsLink href="/konto" className="underline">
							In „Meine Verträge“ verwalten
						</YnsLink>
					</p>
				) : reserved && !abgebrochen ? (
					<p className="rounded-md bg-amber-50 dark:bg-amber-950 p-3 text-sm text-amber-950 dark:text-amber-100">
						Gerade kauft jemand anderes diesen Vertrag. Schau in 30 Minuten noch einmal vorbei.
					</p>
				) : session?.user.role === "user" ? (
					<BuyButton contractId={contract.id} label="Jetzt kaufen" className="w-full rounded-md font-bold" />
				) : (
					<YnsLink
						href={`/login?next=${encodeURIComponent(`/marktplatz/${contract.id}`)}`}
						className="inline-flex h-11 w-full items-center justify-center rounded-md bg-neutral-900 dark:bg-neutral-100 px-6 text-lg font-bold text-white dark:text-neutral-900"
					>
						Anmelden & kaufen
					</YnsLink>
				)}

				<ol className="list-decimal space-y-1 pl-5 text-sm text-neutral-600 dark:text-neutral-400">
					<li>Du bezahlst den Kaufpreis sicher über Stripe an Vertragsmarkt.</li>
					<li>Danach erhältst du die Rufnummer des Vertrags und die Kontaktdaten des Verkäufers.</li>
					<li>
						Der Verkäufer schreibt den Vertrag per offizieller Vertragsübernahme bei {contract.provider} auf
						dich um.
					</li>
				</ol>
			</aside>
		</article>
	);
}
