import { PLATFORM_FEE_PERCENT } from "@/lib/marketplace-shared";
import { EXCLUDED_AREAS, MIN_FEE_CENTS, OFFER_FEE_PERCENT, REQUEST_DAYS } from "@/lib/offers-shared";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Allgemeine Geschäftsbedingungen · Vertragsmarkt" };

type Section = { title: string; items: React.ReactNode[] };

const minFee = `${(MIN_FEE_CENTS / 100).toFixed(2).replace(".", ",")} €`;

const SECTIONS: Section[] = [
	{
		title: "§ 1 Anbieter und Geltungsbereich",
		items: [
			"Die Plattform vertragsmarkt.de (nachfolgend „Vertragsmarkt“) wird betrieben von der Vertragsmarkt UG (haftungsbeschränkt), Gustav-Adolf-Straße 7, 01219 Dresden, E-Mail: info@vertragsmarkt.de.",
			"Diese AGB gelten für die Nutzung der Plattform und für alle Leistungen von Vertragsmarkt gegenüber registrierten Nutzern. Abweichende Bedingungen der Nutzer gelten nicht.",
			"Für Verträge, die Nutzer untereinander schließen, gelten allein die zwischen ihnen vereinbarten Bedingungen; Vertragsmarkt ist nicht Partei dieser Verträge, soweit in § 4 nichts anderes bestimmt ist.",
		],
	},
	{
		title: "§ 2 Leistungen von Vertragsmarkt",
		items: [
			"Vertragsmarkt bietet zwei Dienste an: (a) einen Marktplatz, auf dem Nutzer laufende Verträge (z. B. Mobilfunk, Fitnessstudio, Abonnements) zur Übernahme durch andere Nutzer anbieten (Vertragsübernahme, § 4), und (b) die Möglichkeit, eigene Verträge aus standardisierten Vorlagen zu erstellen, anzubieten und mit anderen Nutzern elektronisch abzuschließen (eigene Vertragsangebote, § 5).",
			"Vertragsmarkt stellt Vorlagen und technische Hilfsmittel bereit. Vertragsmarkt erbringt keine Rechtsberatung und prüft nicht, ob ein Vertrag für den Einzelfall geeignet ist.",
			"Ein Anspruch auf ständige Verfügbarkeit der Plattform besteht nicht. Vertragsmarkt bemüht sich um einen störungsfreien Betrieb; Wartungen werden nach Möglichkeit angekündigt.",
		],
	},
	{
		title: "§ 3 Registrierung und Nutzerkonto",
		items: [
			"Die Nutzung setzt ein Nutzerkonto voraus. Registrieren dürfen sich nur volljährige, unbeschränkt geschäftsfähige natürliche Personen. Jede Person darf nur ein Konto führen.",
			"Der Nutzer macht bei der Registrierung und bei späteren Angaben (insbesondere Name und Anschrift) wahrheitsgemäße Angaben und hält sie aktuell.",
			"Der Nutzer hält seine Zugangsdaten geheim und informiert Vertragsmarkt unverzüglich, wenn er einen Missbrauch vermutet. Für Handlungen Dritter über sein Konto haftet er, wenn er den Missbrauch zu vertreten hat.",
			"Mit der Registrierung kommt ein unentgeltlicher Nutzungsvertrag auf unbestimmte Zeit zustande. Kostenpflichtig sind allein die Gebühren nach §§ 4 und 5.",
		],
	},
	{
		title: "§ 4 Marktplatz für Vertragsübernahmen",
		items: [
			"Der Verkäufer bietet einen eigenen, laufenden Vertrag zur Übernahme an. Er versichert, Inhaber des Vertrags zu sein, dass die Angaben zu Anbieter, Tarif, Kosten und Restlaufzeit zutreffen und dass keine offenen Forderungen bestehen, die die Übernahme verhindern.",
			"Mit der Zahlung des Kaufpreises kommt zwischen Verkäufer und Käufer ein Vertrag über die Übernahme zustande. Verkäufer und Käufer beantragen die Vertragsübernahme anschließend gemeinsam beim jeweiligen Anbieter. Ob der Anbieter der Übernahme zustimmt, liegt nicht im Einflussbereich von Vertragsmarkt; die Bonitätsprüfung erfolgt durch den Anbieter.",
			"Ab der Übernahme trägt der Käufer sämtliche Zahlungspflichten aus dem übernommenen Vertrag gegenüber dem Anbieter, einschließlich einer etwaigen Übernahmegebühr des Anbieters.",
			`Der Käufer zahlt den Kaufpreis über den Zahlungsdienst Stripe an Vertragsmarkt. Vertragsmarkt zahlt dem Verkäufer den Kaufpreis abzüglich einer Gebühr von ${PLATFORM_FEE_PERCENT} % an die hinterlegten Auszahlungsdaten aus, in der Regel innerhalb von 14 Tagen nach erfolgreicher Vertragsübernahme. Das Einstellen eines Vertrags ist kostenlos.`,
			"Scheitert die Übernahme aus Gründen, die der Käufer nicht zu vertreten hat (z. B. weil der Anbieter nicht zustimmt), erstattet Vertragsmarkt dem Käufer den Kaufpreis, solange er noch nicht an den Verkäufer ausgezahlt wurde. Weitergehende Ansprüche zwischen Käufer und Verkäufer bleiben unberührt.",
			"Bestehen begründete Zweifel an einer ordnungsgemäßen Übernahme (z. B. offene Forderungen oder ein Betrugsverdacht), darf Vertragsmarkt die Auszahlung bis zur Klärung zurückhalten.",
		],
	},
	{
		title: "§ 5 Eigene Vertragsangebote",
		items: [
			"Nutzer können Verträge über die Vermietung, den Verkauf, den Tausch und das unentgeltliche Verleihen beweglicher Sachen sowie über Dienst- und Werkleistungen anbieten. Den Vertragstext stellt Vertragsmarkt aus standardisierten Bausteinen und den Angaben des Anbieters zusammen; die verwendete Vorlagenversion steht in jedem Vertrag.",
			"Anbieten dürfen derzeit nur Privatpersonen, die nicht im Rahmen einer gewerblichen oder selbstständigen beruflichen Tätigkeit handeln (Verbraucher im Sinne von § 13 BGB). Der Anbieter erklärt dies vor jeder Veröffentlichung. Maßgeblich ist die tatsächliche Tätigkeit; wer regelmäßig und mit Gewinnerzielungsabsicht anbietet, kann Unternehmer sein. Unternehmer dürfen die Funktion nicht nutzen.",
			"Die Veröffentlichung eines Angebots ist noch kein Angebot im Rechtssinne. Ein Interessent sendet über die Plattform eine Anfrage; diese ist sein Antrag auf Abschluss des angezeigten Vertrags. Er kann die Anfrage zurückziehen, solange der Anbieter sie nicht angenommen hat. Nimmt der Anbieter sie nicht innerhalb von " +
				REQUEST_DAYS +
				" Tagen an, erlischt sie.",
			"Mit der Annahme durch den Anbieter kommt der Vertrag zwischen Anbieter und Interessent zustande. Ist für den Vertrag eine Gebühr zu zahlen (Absatz 6), wird die Annahme erst mit der erfolgreichen Zahlung der Gebühr wirksam. Beide Parteien erhalten den vollständigen Vertrag mit Namen und Anschriften per E-Mail und in ihrem Nutzerkonto; Vertragsmarkt speichert ihn unveränderlich mit einer Prüfsumme.",
			"Vertragsmarkt ist nicht Partei der Verträge nach diesem Paragrafen. Zahlungen aus diesen Verträgen (z. B. Miete, Kaufpreis, Vergütung, Kaution) leisten die Parteien direkt untereinander; Vertragsmarkt nimmt solche Zahlungen nicht entgegen. Für die Erfüllung, für Mängel und für die Rechtmäßigkeit des Angebots ist allein der jeweilige Vertragspartner verantwortlich.",
			`Nimmt der Anbieter eine Anfrage an, zahlt er Vertragsmarkt eine Gebühr von ${OFFER_FEE_PERCENT} % des Vertragswerts, mindestens ${minFee}. Vertragswert ist bei einmaligen Preisen der Preis, bei Tagespreisen der Preis für die vereinbarte Mietzeit und bei monatlichen Preisen der Preis für die Mindestlaufzeit. Leihe und Tausch sind gebührenfrei. Die Gebühr wird mit der Annahme fällig und über Stripe gezahlt. Sie wird nicht erstattet, wenn der Vertrag später nicht erfüllt wird.`,
			"Bei der Anfrage und bei Vertragsschluss sind die Parteien darauf hingewiesen, dass für Verträge zwischen Privatpersonen die besonderen Verbraucherschutzvorschriften, insbesondere das Widerrufsrecht, nicht gelten.",
			"Ordentliche Kündigungen von Verträgen mit monatlicher Zahlung können die Parteien in Textform, auch über ihr Nutzerkonto, erklären. Vertragsmarkt übermittelt die Kündigung an die andere Partei und zeigt das Vertragsende an.",
		],
	},
	{
		title: "§ 6 Steuern und Meldepflichten",
		items: [
			"Jeder Nutzer ist selbst dafür verantwortlich, Einnahmen aus Verträgen zu versteuern und etwa erforderliche Anmeldungen (z. B. Gewerbeanmeldung) vorzunehmen.",
			"Vertragsmarkt ist nach dem Plattformen-Steuertransparenzgesetz (PStTG) verpflichtet, von Anbietern von Verkäufen sowie Dienst- und Werkleistungen Vor- und Nachnamen, Anschrift, Geburtsdatum und Steuer-Identifikationsnummer zu erheben und diese Daten zusammen mit der Anzahl der Verträge, den vereinbarten Entgelten und den Gebühren jährlich an das Bundeszentralamt für Steuern zu melden. Ohne diese Angaben kann ein solches Angebot nicht veröffentlicht werden. Macht ein Anbieter die Angaben nicht oder unrichtig, darf Vertragsmarkt seine Angebote sperren.",
		],
	},
	{
		title: "§ 7 Pflichten der Nutzer und verbotene Angebote",
		items: [
			"Nutzer dürfen nur Angebote einstellen, über die sie verfügen dürfen und die nicht gegen Gesetze, Rechte Dritter oder diese AGB verstoßen. Angaben müssen wahr und vollständig sein; bekannte Mängel sind anzugeben.",
			<>
				Nicht erlaubt sind insbesondere Angebote aus folgenden Bereichen:{" "}
				{EXCLUDED_AREAS.map((a) => a.label).join("; ")}. Diese Bereiche erfordern behördliche Erlaubnisse,
				besondere Formvorschriften (z. B. notarielle Beurkundung) oder Absicherungen, die eine Vorlage nicht
				leisten kann.
			</>,
		],
	},
	{
		title: "§ 8 Meldungen, Moderation und Sperrung",
		items: [
			"Jede Person kann Angebote, die sie für rechtswidrig oder unzulässig hält, über die Funktion „Angebot melden“ melden. Vertragsmarkt bestätigt den Eingang und teilt dem Meldenden seine Entscheidung mit Begründung mit.",
			"Vertragsmarkt prüft gemeldete und auffällige Angebote. Ein automatischer Abgleich mit Schlagwörtern weist auf ausgeschlossene Bereiche hin; Entscheidungen über Sperrungen trifft ein Mensch.",
			"Verstößt ein Angebot gegen Gesetze oder diese AGB, darf Vertragsmarkt es sperren. Der Anbieter erhält eine Begründung mit den Tatsachen, der Grundlage der Entscheidung und den Möglichkeiten, ihr zu widersprechen. Gegen jede Entscheidung kann per E-Mail an info@vertragsmarkt.de Einwand erhoben werden; der Rechtsweg bleibt offen.",
		],
	},
	{
		title: "§ 9 Haftung von Vertragsmarkt",
		items: [
			"Vertragsmarkt haftet unbeschränkt bei Vorsatz und grober Fahrlässigkeit, für Schäden aus der Verletzung des Lebens, des Körpers oder der Gesundheit, nach dem Produkthaftungsgesetz und soweit eine Garantie übernommen wurde.",
			"Bei leicht fahrlässiger Verletzung einer wesentlichen Vertragspflicht, deren Erfüllung die ordnungsgemäße Durchführung des Vertrags erst ermöglicht und auf deren Einhaltung der Nutzer regelmäßig vertrauen darf, haftet Vertragsmarkt nur für den vertragstypischen, vorhersehbaren Schaden. Im Übrigen ist die Haftung für leichte Fahrlässigkeit ausgeschlossen.",
			"Für Inhalte der Nutzer, die Richtigkeit ihrer Angaben und die Erfüllung der zwischen Nutzern geschlossenen Verträge haftet Vertragsmarkt nicht, soweit nicht Absatz 1 oder 2 eingreift.",
		],
	},
	{
		title: "§ 10 Widerrufsrecht für Leistungen von Vertragsmarkt",
		items: [
			<>
				Verbrauchern steht für kostenpflichtige Leistungen von Vertragsmarkt ein gesetzliches Widerrufsrecht
				zu. Einzelheiten stehen in der{" "}
				<Link href="/widerruf" className="underline">
					Widerrufsbelehrung
				</Link>
				.
			</>,
			"Bei eigenen Vertragsangeboten erbringt Vertragsmarkt seine Leistung mit dem Zustandekommen des Vertrags vollständig. Der Anbieter verlangt vor der Zahlung der Gebühr ausdrücklich, dass Vertragsmarkt vor Ablauf der Widerrufsfrist tätig wird, und bestätigt, dass sein Widerrufsrecht damit mit dem Vertragsschluss erlischt (§ 356 Abs. 4 BGB).",
		],
	},
	{
		title: "§ 11 Laufzeit und Kündigung des Nutzungsvertrags",
		items: [
			"Der Nutzer kann den Nutzungsvertrag jederzeit ohne Frist kündigen, z. B. per E-Mail an info@vertragsmarkt.de. Vertragsmarkt kann ihn mit einer Frist von 30 Tagen in Textform kündigen.",
			"Das Recht zur fristlosen Kündigung aus wichtigem Grund bleibt unberührt. Ein wichtiger Grund liegt insbesondere bei wiederholten oder schweren Verstößen gegen diese AGB oder bei Betrugsverdacht vor. Vertragsmarkt begründet die Kündigung.",
			"Bereits geschlossene Verträge zwischen Nutzern bleiben von der Beendigung unberührt. Daten werden nach Vertragsende gelöscht, soweit keine gesetzlichen Aufbewahrungspflichten bestehen (insbesondere nach PStTG, HGB und AO).",
		],
	},
	{
		title: "§ 12 Änderungen dieser AGB",
		items: [
			"Vertragsmarkt teilt Änderungen dieser AGB mindestens sechs Wochen vor ihrem Inkrafttreten per E-Mail mit. Die Änderungen werden nur wirksam, wenn der Nutzer ihnen zustimmt. Stimmt er nicht zu, gelten die bisherigen Bedingungen weiter; beide Seiten können den Nutzungsvertrag dann nach § 11 kündigen.",
			"Für Verträge, die Nutzer untereinander bereits geschlossen haben, gilt stets die Fassung der Vorlage, die bei Vertragsschluss verwendet wurde.",
		],
	},
	{
		title: "§ 13 Datenschutz",
		items: [
			<>
				Wie Vertragsmarkt personenbezogene Daten verarbeitet, steht in der{" "}
				<Link href="/dse" className="underline">
					Datenschutzerklärung
				</Link>
				.
			</>,
		],
	},
	{
		title: "§ 14 Streitbeilegung und Schlussbestimmungen",
		items: [
			"Vertragsmarkt ist nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.",
			"Es gilt das Recht der Bundesrepublik Deutschland unter Ausschluss des UN-Kaufrechts. Bei Verbrauchern gilt diese Rechtswahl nur, soweit dadurch nicht der Schutz durch zwingende Bestimmungen des Rechts des Staates entzogen wird, in dem der Verbraucher seinen gewöhnlichen Aufenthalt hat.",
			"Ist der Nutzer Kaufmann, juristische Person des öffentlichen Rechts oder öffentlich-rechtliches Sondervermögen, ist Gerichtsstand Dresden.",
			"Sind einzelne Bestimmungen dieser AGB unwirksam, bleiben die übrigen wirksam. An die Stelle der unwirksamen Bestimmung treten die gesetzlichen Vorschriften (§ 306 BGB).",
		],
	},
];

export default function AGBPage() {
	return (
		<div className="min-h-screen bg-gray-50 py-8 dark:bg-background">
			<div className="container mx-auto px-4">
				<h1 className="mb-2 text-center text-3xl font-bold">Allgemeine Geschäftsbedingungen</h1>
				<p className="mb-8 text-center text-sm text-muted-foreground">Stand: Dezember 2026</p>
				<div className="mx-auto max-w-4xl rounded-lg bg-white p-8 shadow-lg dark:bg-background">
					{SECTIONS.map((s) => (
						<section key={s.title} className="mb-8">
							<h2 className="mb-4 text-xl font-semibold">{s.title}</h2>
							<ol className="list-decimal space-y-2 pl-5 text-gray-700 dark:text-neutral-300">
								{s.items.map((item, i) => (
									<li key={i}>{item}</li>
								))}
							</ol>
						</section>
					))}
				</div>
			</div>
		</div>
	);
}
