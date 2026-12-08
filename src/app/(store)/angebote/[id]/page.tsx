import { getSession } from "@/lib/auth";
import { getCurrentUser } from "@/lib/current-user";
import { imageUrl } from "@/lib/marketplace-shared";
import {
	CONDITIONS,
	type Condition,
	OFFER_FEE_PERCENT,
	OFFER_TYPES,
	PAYMENT_METHODS,
	getOffer,
	hasAddress,
	priceText,
} from "@/lib/offers";
import { RequestForm } from "@/ui/offers/request-form";
import { ReportForm } from "@/ui/report-form";
import { YnsLink } from "@/ui/yns-link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: { params: Promise<{ id: string }> }): Promise<Metadata> {
	const offer = await getOffer((await props.params).id);
	if (!offer || offer.status !== "active") return {};
	return { title: `${offer.title} · Vertragsmarkt`, description: offer.description.slice(0, 160) };
}

export default async function OfferPage(props: { params: Promise<{ id: string }> }) {
	const { id } = await props.params;
	const [offer, user, session] = await Promise.all([getOffer(id), getCurrentUser(), getSession()]);
	const isOwner = !!user && offer?.providerId === user.id;
	if (!offer || (offer.status !== "active" && !isOwner && session?.user.role !== "admin")) notFound();
	const t = OFFER_TYPES[offer.type];
	const facts: [string, string][] = [
		["Vertragsart", `${t.contract} (${t.law})`],
		["Preis", priceText(offer)],
		...(offer.priceUnit === "monatlich"
			? ([
					["Mindestlaufzeit", `${offer.minTermMonths} ${offer.minTermMonths === 1 ? "Monat" : "Monate"}`],
					["Kündigungsfrist", `${offer.noticeWeeks} Wochen`],
				] as [string, string][])
			: []),
		...(offer.maxDays ? ([["Dauer", `bis zu ${offer.maxDays} Tage`]] as [string, string][]) : []),
		...(offer.deposit > 0
			? ([["Kaution", priceText({ price: offer.deposit, priceUnit: "einmalig" })]] as [string, string][])
			: []),
		...(offer.condition
			? ([["Zustand", CONDITIONS[offer.condition as Condition] ?? offer.condition]] as [string, string][])
			: []),
		...(offer.exchangeWanted ? ([["Im Tausch gegen", offer.exchangeWanted]] as [string, string][]) : []),
		...(offer.deliveryDays
			? ([["Fertigstellung", `${offer.deliveryDays} Tage nach Vertragsschluss`]] as [string, string][])
			: []),
		...(offer.paymentMethod
			? ([["Zahlung", PAYMENT_METHODS[offer.paymentMethod as keyof typeof PAYMENT_METHODS]]] as [
					string,
					string,
				][])
			: []),
		["Ort", offer.city],
		["Angeboten von", offer.provider.name],
	];

	return (
		<article className="grid gap-8 pb-12 pt-4 lg:grid-cols-12">
			<div className="lg:col-span-7">
				<YnsLink href="/angebote" className="text-sm text-muted-foreground hover:underline">
					← Angebote
				</YnsLink>
				<p className="mt-4 text-sm font-medium text-muted-foreground">{t.label}</p>
				<h1 className="text-3xl font-bold">{offer.title}</h1>
				{offer.status !== "active" && (
					<p className="mt-2 rounded-md bg-neutral-100 p-3 text-sm dark:bg-neutral-800">
						Dieses Angebot ist nicht öffentlich sichtbar.
					</p>
				)}
				{offer.images.length > 0 && (
					<div className="mt-6 grid grid-cols-3 gap-2">
						{offer.images.map((key, i) => (
							<a
								key={key}
								href={imageUrl(key)}
								target="_blank"
								rel="noopener noreferrer"
								className={i === 0 ? "col-span-3" : ""}
							>
								<img src={imageUrl(key)} alt="" className="w-full rounded-lg border object-cover" />
							</a>
						))}
					</div>
				)}
				<p className="mt-6 whitespace-pre-wrap">{offer.description}</p>
				{offer.knownDefects && <p className="mt-2 text-sm">Bekannte Mängel: {offer.knownDefects}</p>}
				<dl className="mt-6 grid grid-cols-[max-content,1fr] gap-x-8 gap-y-2 text-sm">
					{facts.map(([k, v]) => (
						<div key={k} className="contents">
							<dt className="font-medium">{k}</dt>
							<dd>{v}</dd>
						</div>
					))}
				</dl>
				<section className="mt-8 rounded-lg bg-neutral-50 p-4 text-sm leading-relaxed dark:bg-neutral-900">
					<h2 className="mb-2 text-base font-semibold">Wichtige Hinweise</h2>
					<ul className="list-disc space-y-1 pl-5">
						<li>
							Der Anbieter hat erklärt, als <strong>Privatperson</strong> und nicht als Unternehmer zu
							handeln. Die besonderen Verbraucherschutzvorschriften, etwa das Widerrufsrecht, gelten für
							diesen Vertrag daher nicht.
						</li>
						<li>
							Der Vertrag kommt nur zwischen dir und dem Anbieter zustande. Vertragsmarkt ist nicht
							Vertragspartei und für die Erfüllung nicht verantwortlich; Zahlungen laufen direkt zwischen
							euch.
						</li>
						<li>
							Der Vertragstext stammt aus einer standardisierten Vorlage. Vertragsmarkt berät nicht rechtlich.
						</li>
					</ul>
				</section>
				<div className="mt-6">
					<ReportForm targetType="angebot" targetId={offer.id} name={user?.name} email={user?.email} />
				</div>
			</div>

			<aside className="grid content-start gap-4 rounded-2xl border p-6 shadow-md lg:col-span-5">
				<h2 className="text-lg font-bold">Vertrag anfragen</h2>
				<p className="text-2xl font-bold tabular-nums">{priceText(offer)}</p>
				{isOwner ? (
					<p className="rounded-md bg-neutral-100 p-3 text-sm dark:bg-neutral-800">
						Das ist dein Angebot.{" "}
						<YnsLink href={`/konto/angebote/${offer.id}`} className="underline">
							Bearbeiten
						</YnsLink>
						. Anbieter zahlen bei Annahme {OFFER_FEE_PERCENT}&nbsp;% des Vertragswerts an Vertragsmarkt.
					</p>
				) : offer.status !== "active" ? null : !user ? (
					<YnsLink
						href={`/login?next=${encodeURIComponent(`/angebote/${offer.id}`)}`}
						className="inline-flex h-11 items-center justify-center rounded-md bg-neutral-900 px-6 font-bold text-white dark:bg-neutral-100 dark:text-neutral-900"
					>
						Anmelden & anfragen
					</YnsLink>
				) : !hasAddress(user) ? (
					<p className="text-sm">
						Für einen Vertrag brauchen wir deinen vollständigen Namen und deine Anschrift.{" "}
						<YnsLink
							href={`/konto/daten?next=${encodeURIComponent(`/angebote/${offer.id}`)}`}
							className="font-medium underline"
						>
							Jetzt angeben
						</YnsLink>
					</p>
				) : (
					<RequestForm
						offerId={offer.id}
						offer={offer}
						providerName={offer.provider.name}
						customerName={user.name}
					/>
				)}
			</aside>
		</article>
	);
}
