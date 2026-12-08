import { CookieResetButton } from "@/ui/cookie-reset-button";

export default function DSEPage() {
	return (
		<div className="min-h-screen bg-gray-50 dark:bg-background py-8">
			<div className="container mx-auto px-4">
				{/* Page Title */}
				<h1 className="text-3xl font-bold text-center mb-8">Datenschutz nach DSGVO</h1>

				{/* Content Container */}
				<div className="bg-white dark:bg-background shadow-lg rounded-lg p-8 max-w-4xl mx-auto">
					{/* Section: I. Name und Anschrift des Verantwortlichen */}
					<section className="mb-8">
						<h2 className="text-xl font-semibold mb-4">I. Name und Anschrift des Verantwortlichen</h2>
						<p className="text-gray-700 dark:text-neutral-300">
							Der Verantwortliche im Sinne der Datenschutz-Grundverordnung und anderer nationaler
							Datenschutzgesetze der Mitgliedsstaaten sowie sonstiger datenschutzrechtlicher Bestimmungen ist
							die:
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Vertragsmarkt UG
							<br />
							Gustav-Adolf-Straße 7
							<br />
							01219 Dresden
							<br />
							info@vertragsmarkt.de
						</p>
					</section>

					{/* Section: II. Name und Anschrift des Datenschutzbeauftragten */}
					<section className="mb-8">
						<h2 className="text-xl font-semibold mb-4">II. Name und Anschrift des Datenschutzbeauftragten</h2>
						<p className="text-gray-700 dark:text-neutral-300">
							Der Datenschutzbeauftragte der Vertragsmarkt ist:
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Vertragsmarkt UG
							<br />
							Gustav-Adolf-Straße 7
							<br />
							01219 Dresden
							<br />
							info@Vertragsmarkt.de
						</p>
					</section>

					{/* Section: III. Allgemeine Hinweise zur Datenverarbeitung */}
					<section className="mb-8">
						<h2 className="text-xl font-semibold mb-4">III. Allgemeine Hinweise zur Datenverarbeitung</h2>
						<p className="text-gray-700 dark:text-neutral-300">
							1. Umfang der Verarbeitung personenbezogener Daten
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							2. Rechtsgrundlage für die Verarbeitung personenbezogener Daten
						</p>
						<p className="text-gray-700 dark:text-neutral-300">3. Datenlöschung und Speicherdauer</p>
						<p className="text-gray-700 dark:text-neutral-300">4. Empfänger Ihrer Daten</p>
					</section>

					{/* Section: IV. Bereitstellung der Website und Erstellung von Logfiles */}
					<section className="mb-8">
						<h2 className="text-xl font-semibold mb-4">
							IV. Bereitstellung der Website und Erstellung von Logfiles
						</h2>
						<p className="text-gray-700 dark:text-neutral-300">
							1. Umfang der Verarbeitung personenbezogener Daten
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Wir erheben und verwenden personenbezogene Daten unserer Nutzer grundsätzlich nur, soweit dies
							zur Bereitstellung einer funktionsfähigen Website, unserer Inhalte und Leistungen von
							Vertragsmarkt erforderlich ist. Die Erhebung und Verwendung personenbezogener Daten unserer
							Nutzer erfolgt regelmäßig nur nach Einwilligung des Nutzers. Eine Ausnahme gilt in solchen
							Fällen, in denen eine vorherige Einholung einer Einwilligung aus tatsächlichen Gründen nicht
							möglich ist und die Verarbeitung der Daten durch gesetzliche Vorschriften gestattet ist.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							2. Rechtsgrundlage für die Verarbeitung personenbezogener Daten
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							a) Soweit wir für Verarbeitungsvorgänge personenbezogener Daten eine Einwilligung der
							betroffenen Person einholen, dient Art. 6 Abs. 1 lit. a EU-Datenschutzgrundverordnung (DSGVO)
							als Rechtsgrundlage.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							b) Bei der Verarbeitung von personenbezogenen Daten, die zur Erfüllung eines Vertrages, dessen
							Vertragspartei die betroffene Person ist, erforderlich ist, dient Art. 6 Abs. 1 lit. b DSGVO als
							Rechtsgrundlage. Dies gilt auch für Verarbeitungsvorgänge, die zur Durchführung vorvertraglicher
							Maßnahmen erforderlich sind.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							c) Soweit eine Verarbeitung personenbezogener Daten zur Erfüllung einer rechtlichen
							Verpflichtung erforderlich ist, der unser Unternehmen unterliegt, dient Art. 6 Abs. 1 lit. c
							DSGVO als Rechtsgrundlage.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							d) Für den Fall, dass lebenswichtige Interessen der betroffenen Person oder einer anderen
							natürlichen Person eine Verarbeitung personenbezogener Daten erforderlich machen, dient Art. 6
							Abs. 1 lit. d DSGVO als Rechtsgrundlage.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							e) Sollte die Verarbeitung zur Wahrnehmung einer Aufgabe erforderlich sein, die im öffentlichen
							Interesse liegt oder in Ausübung öffentlicher Gewalt erfolgt, die dem Verantwortlichen
							übertragen wurde, so dient Art. 6 Abs. 1 lit. e DSGVO als Rechtsgrundlage für die Verarbeitung.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">3. Datenlöschung und Speicherdauer</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Die personenbezogenen Daten der betroffenen Person werden gelöscht oder gesperrt, sobald der
							Zweck der Speicherung entfällt. Eine Speicherung kann darüber hinaus erfolgen, wenn dies durch
							den europäischen oder nationalen Gesetzgeber in unionsrechtlichen Verordnungen, Gesetzen oder
							sonstigen Vorschriften vorgesehen wurde. Eine Sperrung oder Löschung der Daten erfolgt auch
							dann, wenn eine durch die genannten Normen vorgeschriebene Speicherfrist abläuft, es sei denn,
							dass eine Erforderlichkeit zur weiteren Speicherung der Daten für einen Vertragsabschluss oder
							eine Vertragserfüllung besteht.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">4. Empfänger Ihrer Daten</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Empfänger Ihrer Daten sind Auftragsverarbeiter, die den Betrieb dieser Seite und ihrer
							Funktionen sicherstellen.
						</p>
					</section>

					{/* Section: V. Verwendung von Cookies */}
					<section className="mb-8">
						<h2 className="text-xl font-semibold mb-4">V. Verwendung von Cookies</h2>
						<p className="text-gray-700 dark:text-neutral-300">
							1. Beschreibung und Umfang der Datenverarbeitung
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Unsere Webseite verwendet Cookies. Bei Cookies handelt es sich um Textdateien, die im
							Internetbrowser bzw. vom Internetbrowser auf dem Computersystem des Nutzers gespeichert werden.
							Ruft ein Nutzer eine Website auf, so kann ein Cookie auf dem Betriebssystem des Nutzers
							gespeichert werden. Dieser Cookie enthält eine charakteristische Zeichenfolge, die eine
							eindeutige Identifizierung des Browsers beim erneuten Aufrufen der Website ermöglicht. Wir
							setzen Cookies ein, um unsere Website nutzerfreundlicher zu gestalten. Einige Elemente unserer
							Internetseite erfordern es, dass der aufrufende Browser auch nach einem Seitenwechsel
							identifiziert werden kann. In den Cookies werden dabei folgende Daten gespeichert und
							übermittelt: Spracheinstellungen, Speicherung des Wertes, ob Cookies akzeptiert werden.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							2. Rechtsgrundlage für die Datenverarbeitung
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Rechtsgrundlage für die vorübergehende Speicherung der Daten und der Logfiles ist Art. 6 Abs. 1
							lit. f DSGVO.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">3. Zweck der Datenverarbeitung</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Die vorübergehende Speicherung der IP-Adresse durch das System ist notwendig, um eine
							Auslieferung der Website an den Rechner des Nutzers zu ermöglichen. Hierfür muss die IP-Adresse
							des Nutzers für die Dauer der Sitzung gespeichert bleiben. Die Speicherung in Logfiles erfolgt,
							um die Funktionsfähigkeit der Website sicherzustellen, die Benutzererfahrung zu verbessern und
							die Sicherheit unserer informationstechnischen Systeme zu gewährleisten.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">4. Dauer der Speicherung</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Die Daten werden gelöscht, sobald sie für die Erreichung des Zweckes ihrer Erhebung nicht mehr
							erforderlich sind. Im Falle der Erfassung der Daten zur Bereitstellung der Website ist dies der
							Fall, wenn die jeweilige Sitzung beendet ist. Im Falle der Speicherung der Daten in Logfiles ist
							dies nach spätestens 30 Tagen der Fall. Eine darüber hinausgehende Speicherung ist möglich,
							wobei die IP-Adressen der Nutzer dann anonymisiert oder gelöscht werden.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							5. Bereitstellung vorgeschrieben oder erforderlich
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Die Bereitstellung Ihrer personenbezogenen Daten, einschließlich der technisch notwendigen
							Cookies, ist erforderlich, um Ihnen die bestmögliche Nutzung von Vertragsmarkt, unserem
							Jobportal, zu ermöglichen und um Ihnen passende Stellenangebote und Services anbieten zu können.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">6. Profiling</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Vertragsmarkt führt ein Profiling durch, um Ihnen passgenaue Stellenangebote und Empfehlungen
							präsentieren zu können. Dies geschieht auf Grundlage Ihrer Einwilligung und der von Ihnen
							bereitgestellten Informationen, wie z.B. Lebenslauf, Berufserfahrung und Präferenzen. Sie können
							diese Einwilligung jederzeit widerrufen oder Ihre Präferenzen anpassen, indem Sie die
							entsprechenden Einstellungen in Ihrem Vertragsmarkt-Konto vornehmen.
						</p>
						<p className="text-gray-700 dark:text-neutral-300 mt-4">
							Ihre Auswahl zu Cookies können Sie jederzeit widerrufen. Danach fragen wir beim nächsten Besuch
							erneut.
						</p>
						<CookieResetButton />
					</section>

					{/* Section: VI. Verwendung von Google Analytics */}
					<section className="mb-8">
						<h2 className="text-xl font-semibold mb-4">VI. Verwendung von Google Analytics</h2>
						<p className="text-gray-700 dark:text-neutral-300">
							1. Beschreibung und Umfang der Datenverarbeitung
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Unsere Website verwendet Google Analytics, einen Webanalysedienst der Google LLC ("Google").
							Google Analytics verwendet "Cookies", Textdateien, die auf Ihrem Computer gespeichert werden und
							eine Analyse der Benutzung der Website durch Sie ermöglichen. Die durch den Cookie erzeugten
							Informationen über Ihre Benutzung dieser Website werden in der Regel an einen Server von Google
							in den USA übertragen und dort gespeichert.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Zu den gesammelten Daten gehören unter anderem:
						</p>
						<ul className="list-disc list-inside text-gray-700 dark:text-neutral-300">
							<li>IP-Adresse (anonymisiert)</li>
							<li>Besuchte Seiten und Verweildauer</li>
							<li>Verweisende Webseiten</li>
							<li>Betriebssystem und Gerätetyp</li>
							<li>Browser und Browser-Version</li>
						</ul>
						<p className="text-gray-700 dark:text-neutral-300">2. Zweck der Datenverarbeitung</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Der Zweck der Verwendung von Google Analytics ist die Analyse der Nutzung unserer Website, um
							diese stetig zu verbessern und zu optimieren. Die gewonnenen Statistiken ermöglichen uns, unser
							Angebot interessanter und benutzerfreundlicher zu gestalten.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							3. Rechtsgrundlage für die Datenverarbeitung
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Die Rechtsgrundlage für die Verarbeitung der personenbezogenen Daten der Nutzer ist Art. 6 Abs.
							1 lit. f DSGVO. Unser berechtigtes Interesse liegt in der Analyse, Optimierung und Verbesserung
							unserer Website und unserer Angebote.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">4. Widerspruch und Opt-out-Möglichkeit</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Sie können die Speicherung der Cookies durch eine entsprechende Einstellung Ihrer
							Browser-Software verhindern; wir weisen Sie jedoch darauf hin, dass Sie in diesem Fall
							gegebenenfalls nicht sämtliche Funktionen dieser Website vollumfänglich nutzen können. Sie
							können darüber hinaus die Erfassung der durch das Cookie erzeugten und auf Ihre Nutzung der
							Website bezogenen Daten (inkl. Ihrer IP-Adresse) an Google sowie die Verarbeitung dieser Daten
							durch Google verhindern, indem Sie das unter dem folgenden Link verfügbare Browser-Plugin
							herunterladen und installieren:
							<a
								href="https://tools.google.com/dlpage/gaoptout?hl=de"
								target="_blank"
								rel="noopener noreferrer"
								className="text-blue-600 dark:text-blue-400 hover:underline"
							>
								https://tools.google.com/dlpage/gaoptout?hl=de
							</a>
							.
						</p>
						{/* <p className="text-gray-700 dark:text-neutral-300">
							Alternativ zum Browser-Plugin oder innerhalb von Browsern auf mobilen Geräten können Sie auf den
							folgenden Link klicken, um ein Opt-Out-Cookie zu setzen, der die Erfassung durch Google
							Analytics innerhalb dieser Website zukünftig verhindert (dieses Opt-Out-Cookie funktioniert nur
							in diesem Browser und nur für diese Domain, löschen Sie Ihre Cookies in diesem Browser, müssen
							Sie diesen Link erneut klicken:
							<a href="javascript:gaOptout()" className="text-blue-600 dark:text-blue-400 hover:underline">
								Google Analytics deaktivieren
							</a>
							.
						</p> */}
					</section>

					{/* Section: VII. Registrierung */}
					<section className="mb-8">
						<h2 className="text-xl font-semibold mb-4">VII. Registrierung</h2>
						<p className="text-gray-700 dark:text-neutral-300">
							1. Beschreibung und Umfang der Datenverarbeitung
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Auf unserer Internetseite bieten wir Nutzern die Möglichkeit, sich unter Angabe
							personenbezogener Daten zu registrieren. Die Daten werden dabei in eine Eingabemaske eingegeben
							und an uns übermittelt (verschlüsselt) und gespeichert. Eine Weitergabe der Daten an Dritte
							findet nicht statt. Folgende Daten werden im Rahmen des Registrierungsprozesses erhoben:
						</p>
						<ul className="list-disc list-inside text-gray-700 dark:text-neutral-300">
							<li>Vorname</li>
							<li>Nachname</li>
							<li>E-Mail-Adresse</li>
						</ul>
						<p className="text-gray-700 dark:text-neutral-300">
							Im Zeitpunkt der Registrierung werden zudem folgende Daten gespeichert:
						</p>
						<ul className="list-disc list-inside text-gray-700 dark:text-neutral-300">
							<li>Die IP-Adresse des Nutzers</li>
							<li>Datum und Uhrzeit der Registrierung</li>
						</ul>
						<p className="text-gray-700 dark:text-neutral-300">
							2. Rechtsgrundlage für die Datenverarbeitung
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Rechtsgrundlage für die Verarbeitung ist, dass die betroffene Person ihre Einwilligung zu der
							Verarbeitung der sie betreffenden personenbezogenen Daten für einen oder mehrere bestimmte
							Zwecke gegeben hat. Insofern ist Art. 6 Abs. 1 lit. a DSGVO i. V. m. Ihrer Einwilligung die
							Rechtsgrundlage.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">3. Empfänger oder Kategorien von Empfängern</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Die Registrierung des Nutzers erfolgt auf der Plattform Vertragsmarkt. Um sicher zu stellen,
							dass Sie sich für die Erfüllung Ihres Anliegens nicht doppelt registrieren müssen, liegt eine
							zentrale Benutzerdatenbank bei uns. Sie können mit Ihren Benutzerdaten auch
							Verwaltungsleistungen in anderen Kommunen wahrnehmen (nur mit Ihrem Einverständnis). Eine
							Weitergabe der Daten an Dritte findet ansonsten nicht statt.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">4. Zweck der Datenverarbeitung</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Die Registrierung ist erforderlich zur Identifikation des Nutzers und zur Erfüllung der von dem
							Nutzer angefragten Aufgaben.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">5. Dauer der Speicherung</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Die Daten werden gelöscht, sobald sie für die Erreichung des Zweckes ihrer Erhebung nicht mehr
							erforderlich sind. Dies ist für die während des Registrierungsvorgangs erhobenen Daten der Fall,
							wenn die Registrierung auf unserer Internetseite aufgehoben oder abgeändert wird.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							6. Widerspruchs- und Beseitigungsmöglichkeit
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Als Nutzer haben Sie jederzeit die Möglichkeit, die Registrierung aufzulösen. Die über Sie
							gespeicherten Daten können Sie jederzeit abändern lassen. Für die Ausübung des Widerspruchs
							reicht eine formlose Nachricht an info@Vertragsmarkt.de aus.
						</p>
					</section>

					{/* Section: VIII. Kontaktformular */}
					<section className="mb-8 space-y-3 text-gray-700 dark:text-neutral-300">
						<h2 className="text-xl font-semibold mb-4 text-foreground">
							VIII a. Nutzerkonto, Marktplatz, eigene Verträge und weitere Dienste
						</h2>
						<p>
							<strong>Anmeldung mit Google:</strong> Wenn Sie sich mit Google anmelden, erhalten wir von
							Google Ihren Namen, Ihre E-Mail-Adresse und eine Google-Kennung. Rechtsgrundlage ist Art. 6 Abs.
							1 lit. b DSGVO. Anbieter ist Google Ireland Limited, Gordon House, Barrow Street, Dublin 4,
							Irland.
						</p>
						<p>
							<strong>Persönliche Daten für Verträge:</strong> Für Verträge zwischen Nutzern verarbeiten wir
							Vor- und Nachnamen, Anschrift und E-Mail-Adresse beider Parteien sowie den Vertragsinhalt. Diese
							Angaben werden in den Vertrag aufgenommen und dem Vertragspartner erst nach Vertragsschluss
							angezeigt (Art. 6 Abs. 1 lit. b DSGVO). Den geschlossenen Vertrag speichern wir unverändert mit
							Zeitpunkten von Anfrage und Annahme, damit beide Parteien ihn nachweisen können (Art. 6 Abs. 1
							lit. b und f DSGVO).
						</p>
						<p>
							<strong>Plattformsteuer (PStTG):</strong> Von Anbietern von Verkäufen sowie Dienst- und
							Werkleistungen erheben wir zusätzlich Geburtsdatum und Steuer-Identifikationsnummer und melden
							diese Daten mit Anzahl, Entgelten und Gebühren der Verträge jährlich an das Bundeszentralamt für
							Steuern, das sie an die Finanzbehörden weiterleiten kann. Rechtsgrundlage ist Art. 6 Abs. 1 lit.
							c DSGVO in Verbindung mit dem Plattformen-Steuertransparenzgesetz; die Daten bewahren wir zehn
							Jahre auf.
						</p>
						<p>
							<strong>Zahlungen:</strong> Kaufpreise im Marktplatz für Vertragsübernahmen und Gebühren für
							eigene Verträge werden über Stripe Payments Europe Ltd., 1 Grand Canal Street Lower, Dublin 2,
							Irland, abgewickelt. Stripe erhält dazu Ihre E-Mail-Adresse und Zahlungsdaten (Art. 6 Abs. 1
							lit. b DSGVO). Für Auszahlungen an Verkäufer speichern wir IBAN und Kontoinhaber oder die
							PayPal-Adresse.
						</p>
						<p>
							<strong>Meldungen von Inhalten:</strong> Wenn Sie ein Angebot melden, verarbeiten wir Ihren
							Namen, Ihre E-Mail-Adresse und Ihre Begründung, um die Meldung zu bearbeiten und Ihnen die
							Entscheidung mitzuteilen (Art. 6 Abs. 1 lit. c DSGVO in Verbindung mit Art. 16 Digital Services
							Act).
						</p>
						<p>
							<strong>E-Mails:</strong> Benachrichtigungen versenden wir über unser Postfach bei Hostinger
							International Ltd., 61 Lordou Vironos Street, 6023 Larnaca, Zypern (Art. 6 Abs. 1 lit. b DSGVO).
						</p>
						<p>
							<strong>Bilder:</strong> Hochgeladene Bilder speichern wir bei Scaleway SAS, 8 rue de la Ville
							l'Évêque, 75008 Paris, Frankreich, in einem Rechenzentrum in Amsterdam. Standortdaten (EXIF)
							werden beim Hochladen entfernt.
						</p>
						<p>
							<strong>Besucherzählung:</strong> Wir zählen ohne Cookies, wie oft unsere Seiten aufgerufen
							werden. Gespeichert werden nur Tag, Seite und Anzahl, keine IP-Adressen oder Kennungen, die
							einen Bezug zu Ihrer Person erlauben.
						</p>
						<p>
							<strong>Speicherdauer:</strong> Kontodaten löschen wir nach Beendigung des Nutzungsvertrags.
							Geschlossene Verträge und abrechnungsrelevante Daten bewahren wir so lange auf, wie es
							gesetzlich vorgeschrieben ist (bis zu zehn Jahre nach HGB, AO und PStTG).
						</p>
					</section>

					<section className="mb-8">
						<h2 className="text-xl font-semibold mb-4">VIII. Kontaktformular</h2>
						<p className="text-gray-700 dark:text-neutral-300">
							1. Beschreibung und Umfang der Datenverarbeitung
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Wir bieten Ihnen auf unserer Internetseite ein Kontaktformular an. Wenn Sie dieses nutzen,
							werden die von Ihnen eingegebenen Daten an uns übermittelt und gespeichert. Die Angabe der Daten
							ist freiwillig. Die Daten werden ausschließlich für die Bearbeitung Ihrer Anfrage verwendet.
							Eine Weitergabe der Daten an Dritte findet nicht statt.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							2. Rechtsgrundlage für die Datenverarbeitung
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Rechtsgrundlage für die Verarbeitung ist, dass die betroffene Person ihre Einwilligung zu der
							Verarbeitung der sie betreffenden personenbezogenen Daten für einen oder mehrere bestimmte
							Zwecke gegeben hat. Insofern ist Art. 6 Abs. 1 lit. a DSGVO i. V. m. Ihrer Einwilligung die
							Rechtsgrundlage.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">3. Empfänger oder Kategorien von Empfängern</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Empfänger der Daten sind ggf. Auftragsverarbeiter, die wir zur Erfüllung unserer vertraglichen
							Pflichten einsetzen.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">4. Zweck der Datenverarbeitung</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Die Verarbeitung der Daten aus dem Kontaktformular erfolgt zur Bearbeitung Ihrer Anfrage.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">5. Dauer der Speicherung</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Ihre Anfrage über das Kontaktformular wird nicht gespeichert.
						</p>
					</section>

					{/* Section: IX. Rechte der betroffenen Person */}
					<section className="mb-8">
						<h2 className="text-xl font-semibold mb-4">IX. Rechte der betroffenen Person</h2>
						<p className="text-gray-700 dark:text-neutral-300">1. Auskunftsrecht</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Sie können vom Jobportal Vertragsmarkt als verantwortliche Stelle eine Bestätigung darüber
							verlangen, ob personenbezogene Daten, die Sie betreffen, von uns verarbeitet werden.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Liegt eine solche Verarbeitung vor, können Sie vom Jobportal Vertragsmarkt über folgende
							Informationen Auskunft verlangen:
						</p>
						<ul className="list-disc list-inside text-gray-700 dark:text-neutral-300">
							<li>die Zwecke, zu denen die personenbezogenen Daten verarbeitet werden;</li>
							<li>die Kategorien von personenbezogenen Daten, welche verarbeitet werden;</li>
							<li>
								die Empfänger bzw. die Kategorien von Empfängern, gegenüber denen die Sie betreffenden
								personenbezogenen Daten offengelegt wurden oder noch offengelegt werden;
							</li>
							<li>
								die geplante Dauer der Speicherung der Sie betreffenden personenbezogenen Daten oder, falls
								konkrete Angaben hierzu nicht möglich sind, Kriterien für die Festlegung der Speicherdauer;
							</li>
							<li>
								das Bestehen eines Rechts auf Berichtigung oder Löschung der Sie betreffenden
								personenbezogenen Daten, eines Rechts auf Einschränkung der Verarbeitung durch das Jobportal
								Vertragsmarkt oder eines Widerspruchsrechts gegen diese Verarbeitung;
							</li>
							<li>das Bestehen eines Beschwerderechts bei einer Aufsichtsbehörde;</li>
							<li>
								alle verfügbaren Informationen über die Herkunft der Daten, wenn die personenbezogenen Daten
								nicht bei der betroffenen Person erhoben werden;
							</li>
							<li>
								das Bestehen einer automatisierten Entscheidungsfindung einschließlich Profiling gemäß Art. 22
								Abs. 1 und 4 DSGVO und – zumindest in diesen Fällen – aussagekräftige Informationen über die
								involvierte Logik sowie die Tragweite und die angestrebten Auswirkungen einer derartigen
								Verarbeitung für die betroffene Person.
							</li>
						</ul>
						<p className="text-gray-700 dark:text-neutral-300">
							Ihnen steht das Recht zu, Auskunft darüber zu verlangen, ob die Sie betreffenden
							personenbezogenen Daten in ein Drittland oder an eine internationale Organisation übermittelt
							werden. In diesem Zusammenhang können Sie verlangen, über die geeigneten Garantien gem. Art. 46
							DSGVO im Zusammenhang mit der Übermittlung unterrichtet zu werden.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">2. Recht auf Berichtigung</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Sie haben ein Recht auf Berichtigung und/oder Vervollständigung gegenüber dem Jobportal
							Vertragsmarkt, sofern die verarbeiteten personenbezogenen Daten, die Sie betreffen, unrichtig
							oder unvollständig sind. Das Jobportal Vertragsmarkt hat die Berichtigung unverzüglich
							vorzunehmen.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">3. Recht auf Einschränkung der Verarbeitung</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Unter den folgenden Voraussetzungen können Sie die Einschränkung der Verarbeitung der Sie
							betreffenden personenbezogenen Daten verlangen:
						</p>
						<ul className="list-disc list-inside text-gray-700 dark:text-neutral-300">
							<li>
								wenn Sie die Richtigkeit der Sie betreffenden personenbezogenen Daten für eine Dauer
								bestreiten, die es dem Jobportal Vertragsmarkt ermöglicht, die Richtigkeit der
								personenbezogenen Daten zu überprüfen;
							</li>
							<li>
								wenn die Verarbeitung unrechtmäßig ist und Sie die Löschung der personenbezogenen Daten
								ablehnen und stattdessen die Einschränkung der Verarbeitung verlangen;
							</li>
							<li>
								wenn das Jobportal Vertragsmarkt die personenbezogenen Daten für die Zwecke der Verarbeitung
								nicht länger benötigt, Sie diese jedoch zur Geltendmachung, Ausübung oder Verteidigung von
								Rechtsansprüchen benötigen;
							</li>
							<li>
								wenn Sie Widerspruch gegen die Verarbeitung gemäß Art. 21 Abs. 1 DSGVO eingelegt haben und
								noch nicht feststeht, ob die berechtigten Gründe des Jobportal Vertragsmarkt gegenüber Ihren
								Gründen überwiegen.
							</li>
						</ul>
						<p className="text-gray-700 dark:text-neutral-300">4. Recht auf Löschung</p>
						<p className="text-gray-700 dark:text-neutral-300">
							a) Löschungspflicht
							<br />
							Sie können von Vertragsmarkt verlangen, dass die Sie betreffenden personenbezogenen Daten
							unverzüglich gelöscht werden, und Vertragsmarkt ist verpflichtet, diese Daten unverzüglich zu
							löschen, sofern einer der folgenden Gründe zutrifft:
						</p>
						<ul className="list-disc list-inside text-gray-700 dark:text-neutral-300">
							<li>
								Die Sie betreffenden personenbezogenen Daten sind für die Zwecke, für die sie erhoben oder auf
								sonstige Weise verarbeitet wurden, nicht mehr notwendig.
							</li>
							<li>
								Sie widerrufen Ihre Einwilligung, auf die sich die Verarbeitung gem. Art. 6 Abs. 1 lit. a oder
								Art. 9 Abs. 2 lit. a DSGVO stützte, und es fehlt an einer anderweitigen Rechtsgrundlage für
								die Verarbeitung.
							</li>
							<li>
								Sie legen gem. Art. 21 Abs. 1 DSGVO Widerspruch gegen die Verarbeitung ein und es liegen keine
								vorrangigen berechtigten Gründe für die Verarbeitung vor, oder Sie legen gem. Art. 21 Abs. 2
								DSGVO Widerspruch gegen die Verarbeitung ein.
							</li>
							<li>Die Sie betreffenden personenbezogenen Daten wurden unrechtmäßig verarbeitet.</li>
							<li>
								Die Löschung der Sie betreffenden personenbezogenen Daten ist zur Erfüllung einer rechtlichen
								Verpflichtung nach dem Unionsrecht oder dem Recht der Mitgliedstaaten erforderlich, dem
								Vertragsmarkt unterliegt.
							</li>
							<li>
								Die Sie betreffenden personenbezogenen Daten wurden in Bezug auf angebotene Dienste der
								Informationsgesellschaft gemäß Art. 8 Abs. 1 DSGVO erhoben.
							</li>
						</ul>
						<p className="text-gray-700 dark:text-neutral-300">
							b) Information an Dritte
							<br />
							Hat Vertragsmarkt die Sie betreffenden personenbezogenen Daten öffentlich gemacht und ist sie
							gem. Art. 17 Abs. 1 DSGVO zu deren Löschung verpflichtet, so trifft Vertragsmarkt unter
							Berücksichtigung der verfügbaren Technologie und der Implementierungskosten angemessene
							Maßnahmen, auch technischer Art, um für die Datenverarbeitung Verantwortliche, die die
							personenbezogenen Daten verarbeiten, darüber zu informieren, dass Sie als betroffene Person von
							ihnen die Löschung aller Links zu diesen personenbezogenen Daten oder von Kopien oder
							Replikationen dieser personenbezogenen Daten verlangt haben.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							c) Ausnahmen
							<br />
							Das Recht auf Löschung besteht nicht, soweit die Verarbeitung erforderlich ist:
						</p>
						<ul className="list-disc list-inside text-gray-700 dark:text-neutral-300">
							<li>zur Ausübung des Rechts auf freie Meinungsäußerung und Information;</li>
							<li>
								zur Erfüllung einer rechtlichen Verpflichtung, die die Verarbeitung nach dem Recht der Union
								oder der Mitgliedstaaten, dem Vertragsmarkt unterliegt, erfordert, oder zur Wahrnehmung einer
								Aufgabe, die im öffentlichen Interesse liegt oder in Ausübung öffentlicher Gewalt erfolgt, die
								Vertragsmarkt übertragen wurde;
							</li>
							<li>
								aus Gründen des öffentlichen Interesses im Bereich der öffentlichen Gesundheit gemäß Art. 9
								Abs. 2 lit. h und i sowie Art. 9 Abs. 3 DSGVO;
							</li>
							<li>
								für im öffentlichen Interesse liegende Archivzwecke, wissenschaftliche oder historische
								Forschungszwecke oder für statistische Zwecke gem. Art. 89 Abs. 1 DSGVO, soweit das unter
								Abschnitt a) genannte Recht voraussichtlich die Verwirklichung der Ziele dieser Verarbeitung
								unmöglich macht oder ernsthaft beeinträchtigt, oder
							</li>
							<li>zur Geltendmachung, Ausübung oder Verteidigung von Rechtsansprüchen.</li>
						</ul>
						<p className="text-gray-700 dark:text-neutral-300">5. Recht auf Unterrichtung</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Haben Sie das Recht auf Berichtigung, Löschung oder Einschränkung der Verarbeitung gegenüber
							Vertragsmarkt geltend gemacht, ist diese verpflichtet, allen Empfängern, denen die Sie
							betreffenden personenbezogenen Daten offengelegt wurden, diese Berichtigung oder Löschung der
							Daten oder Einschränkung der Verarbeitung mitzuteilen, es sei denn, dies erweist sich als
							unmöglich oder ist mit einem unverhältnismäßigen Aufwand verbunden. Ihnen steht gegenüber
							Vertragsmarkt das Recht zu, über diese Empfänger unterrichtet zu werden.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">6. Recht auf Datenübertragbarkeit</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Sie haben das Recht, die Sie betreffenden personenbezogenen Daten, die Sie Vertragsmarkt
							bereitgestellt haben, in einem strukturierten, gängigen und maschinenlesbaren Format zu
							erhalten. Außerdem haben Sie das Recht, diese Daten einem anderen Verantwortlichen ohne
							Behinderung durch Vertragsmarkt, der die personenbezogenen Daten bereitgestellt wurden, zu
							übermitteln, sofern
						</p>
						<ul className="list-disc list-inside text-gray-700 dark:text-neutral-300">
							<li>
								die Verarbeitung auf einer Einwilligung gem. Art. 6 Abs. 1 lit. a DSGVO oder Art. 9 Abs. 2
								lit. a DSGVO oder auf einem Vertrag gem. Art. 6 Abs. 1 lit. b DSGVO beruht und
							</li>
							<li>die Verarbeitung mithilfe automatisierter Verfahren erfolgt.</li>
						</ul>
						<p className="text-gray-700 dark:text-neutral-300">
							In Ausübung dieses Rechts haben Sie ferner das Recht, zu erwirken, dass die Sie betreffenden
							personenbezogenen Daten direkt von einem Verantwortlichen einem anderen Verantwortlichen
							übermittelt werden, soweit dies technisch machbar ist. Freiheiten und Rechte anderer Personen
							dürfen hierdurch nicht beeinträchtigt werden. Das Recht auf Datenübertragbarkeit gilt nicht für
							eine Verarbeitung personenbezogener Daten, die für die Wahrnehmung einer Aufgabe erforderlich
							ist, die im öffentlichen Interesse liegt oder in Ausübung öffentlicher Gewalt erfolgt, die dem
							Verantwortlichen übertragen wurde.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">7. Widerspruchsrecht</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Sie haben das Recht, aus Gründen, die sich aus Ihrer besonderen Situation ergeben, jederzeit
							gegen die Verarbeitung der Sie betreffenden personenbezogenen Daten, die aufgrund von Art. 6
							Abs. 1 lit. e oder f DSGVO erfolgt, Widerspruch einzulegen; dies gilt auch für ein auf diese
							Bestimmungen gestütztes Profiling. Vertragsmarkt verarbeitet die Sie betreffenden
							personenbezogenen Daten nicht mehr, es sei denn, sie kann zwingende schutzwürdige Gründe für die
							Verarbeitung nachweisen, die Ihre Interessen, Rechte und Freiheiten überwiegen, oder die
							Verarbeitung dient der Geltendmachung, Ausübung oder Verteidigung von Rechtsansprüchen. Werden
							die Sie betreffenden personenbezogenen Daten verarbeitet, um Direktwerbung zu betreiben, haben
							Sie das Recht, jederzeit Widerspruch gegen die Verarbeitung der Sie betreffenden
							personenbezogenen Daten zum Zwecke derartiger Werbung einzulegen;
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							8. Recht auf Widerruf der datenschutzrechtlichen Einwilligungserklärung
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Sie haben das Recht, Ihre datenschutzrechtliche Einwilligungserklärung jederzeit zu widerrufen.
							Durch den Widerruf der Einwilligung wird die Rechtmäßigkeit der aufgrund der Einwilligung bis
							zum Widerruf erfolgten Verarbeitung nicht berührt.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							9. Automatisierte Entscheidung im Einzelfall einschließlich Profiling
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Sie haben das Recht, nicht einer ausschließlich auf einer automatisierten Verarbeitung –
							einschließlich Profiling – beruhenden Entscheidung unterworfen zu werden, die Ihnen gegenüber
							rechtliche Wirkung entfaltet oder Sie in ähnlicher Weise erheblich beeinträchtigt. Dies gilt
							nicht, wenn die Entscheidung
						</p>
						<ul className="list-disc list-inside text-gray-700 dark:text-neutral-300">
							<li>
								für den Abschluss oder die Erfüllung eines Vertrags zwischen Ihnen und Vertragsmarkt
								erforderlich ist,
							</li>
							<li>
								aufgrund von Rechtsvorschriften der Union oder der Mitgliedstaaten, denen Vertragsmarkt
								unterliegt, zulässig ist und diese Rechtsvorschriften angemessene Maßnahmen zur Wahrung Ihrer
								Rechte und Freiheiten sowie Ihrer berechtigten Interessen enthalten oder
							</li>
							<li>mit Ihrer ausdrücklichen Einwilligung erfolgt.</li>
						</ul>
						<p className="text-gray-700 dark:text-neutral-300">
							Allerdings dürfen diese Entscheidungen nicht auf besonderen Kategorien personenbezogener Daten
							nach Art. 9 Abs. 1 DSGVO beruhen, sofern nicht Art. 9 Abs. 2 lit. a oder g DSGVO gilt und
							angemessene Maßnahmen zum Schutz der Rechte und Freiheiten sowie Ihrer berechtigten Interessen
							getroffen wurden.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Hinsichtlich der in (1) und (3) genannten Fälle trifft Vertragsmarkt angemessene Maßnahmen, um
							die Rechte und Freiheiten sowie Ihre berechtigten Interessen zu wahren, wozu mindestens das
							Recht auf Erwirkung des Eingreifens einer Person seitens des Verantwortlichen, auf Darlegung des
							eigenen Standpunkts und auf Anfechtung der Entscheidung gehört.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							10. Recht auf Beschwerde bei einer Aufsichtsbehörde
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Unbeschadet eines anderweitigen verwaltungsrechtlichen oder gerichtlichen Rechtsbehelfs steht
							Ihnen das Recht auf Beschwerde bei einer Aufsichtsbehörde, insbesondere in dem Mitgliedstaat
							Ihres Aufenthaltsorts, Ihres Arbeitsplatzes oder des Orts des mutmaßlichen Verstoßes, zu, wenn
							Sie der Ansicht sind, dass die Verarbeitung der Sie betreffenden personenbezogenen Daten gegen
							die DSGVO verstößt.
						</p>
						<p className="text-gray-700 dark:text-neutral-300">
							Die Aufsichtsbehörde, bei der die Beschwerde eingereicht wurde, unterrichtet den
							Beschwerdeführer über den Stand und die Ergebnisse der Beschwerde einschließlich der Möglichkeit
							eines gerichtlichen Rechtsbehelfs nach Art. 78 DSGVO.
						</p>
					</section>
				</div>
			</div>
		</div>
	);
}

// export default function DSEPage() {
//     return (
//         <div>
//             <div className="text-wrap">
//                 <br />
//                 <div className="text-2xl text-center">Datenschutz nach DSGVO</div>
//                 <br />

//                 <div className="h5">I. Name und Anschrift des Verantwortlichen</div>
//                 <p>Der Verantwortliche im Sinne der Datenschutz-Grundverordnung und anderer nationaler Datenschutzgesetze der
//                     Mitgliedsstaaten sowie sonstiger datenschutzrechtlicher Bestimmungen ist die:</p>
//                 <p>Vertragsmarkt UG Einzelunternehmen</p>
//                 <p>Gustav-Adolf-Straße 7</p>
//                 <p>01219 Dresden</p>
//                 <p>info@vertragsmarkt.de</p>
//             </div>

//             <div>
//                 <div className="text-h5">II. Name und Anschrift des Datenschutzbeauftragten</div>
//                 <p>Der Datenschutzbeauftragte der vertragsmarkt ist:</p>
//                 <p>Vertragsmarkt Einzelunternehmen</p>
//                 <p>Gustav-Adolf-Straße 7</p>
//                 <p>01219 Dresden</p>
//                 <p>info@Vertragsmarkt.de</p>
//             </div>

//             <div>
//                 <div className="text-h5">III. Allgemeine Hinweise zur Datenverarbeitung</div>
//                 <p>1. Umfang der Verarbeitung personenbezogener Daten</p>
//                 <p>2. Rechtsgrundlage für die Verarbeitung personenbezogener Daten</p>
//                 <p>3. Datenlöschung und Speicherdauer</p>
//                 <p>4. Empfänger Ihrer Daten</p>
//             </div>

//             <div>
//                 <div className="text-h5">IV. Bereitstellung der Website und Erstellung von Logfiles</div>
//                 <p>1.Umfang der Verarbeitung personenbezogener Daten</p>
//                 <p>Wir erheben und verwenden personenbezogene Daten unserer Nutzer grundsätzlich nur, soweit dies zur
//                     Bereitstellung einer funktionsfähigen Website, unserer Inhalte und Leistungen von Vertragsmarkt erforderlich ist.
//                     Die Erhebung und Verwendung personenbezogener Daten unserer Nutzer erfolgt regelmäßig nur nach Einwilligung des
//                     Nutzers. Eine Ausnahme gilt in solchen Fällen, in denen eine vorherige Einholung einer Einwilligung aus
//                     tatsächlichen Gründen nicht möglich ist und die Verarbeitung der Daten durch gesetzliche Vorschriften gestattet
//                     ist.</p>
//                 <p>2. Rechtsgrundlage für die Verarbeitung personenbezogener Daten</p>
//                 <p>a) Soweit wir für Verarbeitungsvorgänge personenbezogener Daten eine Einwilligung der betroffenen Person
//                     einholen, dient Art. 6 Abs. 1 lit. a EU-Datenschutzgrundverordnung (DSGVO) als Rechtsgrundlage.</p>
//                 <p>b) Bei der Verarbeitung von personenbezogenen Daten, die zur Erfüllung eines Vertrages, dessen Vertragspartei
//                     die betroffene Person ist, erforderlich ist, dient Art. 6 Abs. 1 lit. b DSGVO als Rechtsgrundlage. Dies gilt
//                     auch für Verarbeitungsvorgänge, die zur Durchführung vorvertraglicher Maßnahmen erforderlich sind.</p>
//                 <p>c) Soweit eine Verarbeitung personenbezogener Daten zur Erfüllung einer rechtlichen Verpflichtung erforderlich
//                     ist, der unser Unternehmen unterliegt, dient Art. 6 Abs. 1 lit. c DSGVO als Rechtsgrundlage.</p>
//                 <p>d) Für den Fall, dass lebenswichtige Interessen der betroffenen Person oder einer anderen natürlichen Person
//                     eine Verarbeitung personenbezogener Daten erforderlich machen, dient Art. 6 Abs. 1 lit. d DSGVO als
//                     Rechtsgrundlage.</p>
//                 <p>e) Sollte die Verarbeitung zur Wahrnehmung einer Aufgabe erforderlich sein, die im öffentlichen Interesse liegt
//                     oder in Ausübung öffentlicher Gewalt erfolgt, die dem Verantwortlichen übertragen wurde, so dient Art. 6 Abs. 1
//                     lit. e DSGVO als Rechtsgrundlage für die Verarbeitung.</p>
//                 <p>3. Datenlöschung und Speicherdauer</p>
//                 <p>Die personenbezogenen Daten der betroffenen Person werden gelöscht oder gesperrt, sobald der Zweck der
//                     Speicherung entfällt. Eine Speicherung kann darüber hinaus erfolgen, wenn dies durch den europäischen oder
//                     nationalen Gesetzgeber in unionsrechtlichen Verordnungen, Gesetzen oder sonstigen Vorschriften vorgesehen wurde.
//                     Eine Sperrung oder Löschung der Daten erfolgt auch dann, wenn eine durch die genannten Normen vorgeschriebene
//                     Speicherfrist abläuft, es sei denn, dass eine Erforderlichkeit zur weiteren Speicherung der Daten für einen
//                     Vertragsabschluss oder eine Vertragserfüllung besteht.</p>
//                 <p>4. Empfänger Ihrer Daten</p>
//                 <p>Empfänger Ihrer Daten sind Auftragsverarbeiter, die den Betrieb dieser Seite und ihrer Funktionen sicherstellen
//                 </p>

//             </div>

//             <div>
//                 <div className="text-h5">V. Verwendung von Cookies</div>
//                 <p>1. Beschreibung und Umfang der Datenverarbeitung</p>
//                 <p>Unsere Webseite verwendet Cookies. Bei Cookies handelt es sich um Textdateien, die im Internetbrowser bzw. vom
//                     Internetbrowser auf dem Computersystem des Nutzers gespeichert werden. Ruft ein Nutzer eine Website auf, so kann
//                     ein Cookie auf dem Betriebssystem des Nutzers gespeichert werden. Dieser Cookie enthält eine charakteristische
//                     Zeichenfolge, die eine eindeutige Identifizierung des Browsers beim erneuten Aufrufen der Website ermöglicht.
//                     Wir setzen Cookies ein, um unsere Website nutzerfreundlicher zu gestalten. Einige Elemente unserer Internetseite
//                     erfordern es, dass der aufrufende Browser auch nach einem Seitenwechsel identifiziert werden kann.
//                     In den Cookies werden dabei folgende Daten gespeichert und übermittelt:
//                     Spracheinstellungen,
//                     Speicherung des Wertes, ob Cookies akzeptiert werden.
//                 </p>
//                 <p>2. Rechtsgrundlage für die Datenverarbeitung</p>
//                 <p>Rechtsgrundlage für die vorübergehende Speicherung der Daten und der Logfiles ist Art. 6 Abs. 1 lit. f DSGVO.
//                 </p>
//                 <p>3. Zweck der Datenverarbeitung</p>
//                 <p>Die vorübergehende Speicherung der IP-Adresse durch das System ist notwendig, um eine Auslieferung der Website
//                     an den Rechner des Nutzers zu ermöglichen. Hierfür muss die IP-Adresse des Nutzers für die Dauer der Sitzung
//                     gespeichert bleiben. Die Speicherung in Logfiles erfolgt, um die Funktionsfähigkeit der Website sicherzustellen,
//                     die Benutzererfahrung zu verbessern und die Sicherheit unserer informationstechnischen Systeme zu gewährleisten.
//                 </p>
//                 <p>4. Dauer der Speicherung</p>
//                 <p>Die Daten werden gelöscht, sobald sie für die Erreichung des Zweckes ihrer Erhebung nicht mehr erforderlich
//                     sind. Im Falle der Erfassung der Daten zur Bereitstellung der Website ist dies der Fall, wenn die jeweilige
//                     Sitzung beendet ist. Im Falle der Speicherung der Daten in Logfiles ist dies nach spätestens 30 Tagen der Fall.
//                     Eine darüber hinausgehende Speicherung ist möglich, wobei die IP-Adressen der Nutzer dann anonymisiert oder
//                     gelöscht</p>
//                 <p>5. Bereitstellung vorgeschrieben oder erforderlich</p>
//                 <p>Die Bereitstellung Ihrer personenbezogenen Daten, einschließlich der technisch notwendigen Cookies, ist
//                     erforderlich, um Ihnen die bestmögliche Nutzung von Vertragsmarkt, unserem Jobportal, zu ermöglichen und um Ihnen
//                     passende Stellenangebote und Services anbieten zu können.</p>
//                 <p>6. Profiling</p>
//                 <p>Vertragsmarkt führt ein Profiling durch, um Ihnen passgenaue Stellenangebote und Empfehlungen präsentieren zu
//                     können. Dies geschieht auf Grundlage Ihrer Einwilligung und der von Ihnen bereitgestellten Informationen, wie
//                     z.B. Lebenslauf, Berufserfahrung und Präferenzen. Sie können diese Einwilligung jederzeit widerrufen oder Ihre
//                     Präferenzen anpassen, indem Sie die entsprechenden Einstellungen in Ihrem Vertragsmarkt-Konto vornehmen.</p>

//             </div>

//             <div>
//                 <div className="text-h5">VI. Verwendung von Google Analytic </div>
//                 <p>1. Beschreibung und Umfang der Datenverarbeitung</p>
//                 <p>Unsere Website verwendet Google Analytics, einen Webanalysedienst der Google LLC ("Google"). Google Analytics
//                     verwendet "Cookies", Textdateien, die auf Ihrem Computer gespeichert werden und eine Analyse der Benutzung der
//                     Website durch Sie ermöglichen. Die durch den Cookie erzeugten Informationen über Ihre Benutzung dieser Website
//                     werden in der Regel an einen Server von Google in den USA übertragen und dort gespeichert.</p>
//                 <p>Zu den gesammelten Daten gehören unter anderem:</p>
//                 <ul>
//                     <li>IP-Adresse (anonymisiert)</li>
//                     <li>Besuchte Seiten und Verweildauer</li>
//                     <li>Verweisende Webseiten</li>
//                     <li>Betriebssystem und Gerätetyp</li>
//                     <li>Browser und Browser-Version</li>

//                 </ul>

//                 <p>2. Zweck der Datenverarbeitung</p>
//                 <p>Der Zweck der Verwendung von Google Analytics ist die Analyse der Nutzung unserer Website, um diese stetig zu
//                     verbessern und zu optimieren. Die gewonnenen Statistiken ermöglichen uns, unser Angebot interessanter und
//                     benutzerfreundlicher zu gestalten.</p>
//                 <p>3. Rechtsgrundlage für die Datenverarbeitung</p>
//                 <p>Die Rechtsgrundlage für die Verarbeitung der personenbezogenen Daten der Nutzer ist Art. 6 Abs. 1 lit. f DSGVO.
//                     Unser berechtigtes Interesse liegt in der Analyse, Optimierung und Verbesserung unserer Website und unserer
//                     Angebote.</p>
//                 <p>4. Widerspruch und Opt-out-Möglichkeit</p>
//                 <p>Sie können die Speicherung der Cookies durch eine entsprechende Einstellung Ihrer Browser-Software verhindern;
//                     wir weisen Sie jedoch darauf hin, dass Sie in diesem Fall gegebenenfalls nicht sämtliche Funktionen dieser
//                     Website vollumfänglich nutzen können. Sie können darüber hinaus die Erfassung der durch das Cookie erzeugten und
//                     auf Ihre Nutzung der Website bezogenen Daten (inkl. Ihrer IP-Adresse) an Google sowie die Verarbeitung dieser
//                     Daten durch Google verhindern, indem Sie das unter dem folgenden Link verfügbare Browser-Plugin herunterladen
//                     und installieren:
//                     <a href="https://tools.google.com/dlpage/gaoptout?hl=de" target="_blank"
//                         rel="noopener noreferrer">https://tools.google.com/dlpage/gaoptout?hl=de</a>.
//                 </p>

//                 <p>Alternativ zum Browser-Plugin oder innerhalb von Browsern auf mobilen Geräten können Sie auf den folgenden Link
//                     klicken, um ein Opt-Out-Cookie zu setzen, der die Erfassung durch Google Analytics innerhalb dieser Website
//                     zukünftig verhindert (dieses Opt-Out-Cookie funktioniert nur in diesem Browser und nur für diese Domain, löschen
//                     Sie Ihre Cookies in diesem Browser, müssen Sie diesen Link erneut klicken:

//                     <a href="javascript:gaOptout()">Google Analytics deaktivieren</a>.
//                 </p>
//             </div>

//             <div>
//                 <div className="text-h5">VII. Registrierung </div>
//                 <p>1. Beschreibung und Umfang der Datenverarbeitung</p>
//                 <p>Auf unserer Internetseite bieten wir Nutzern die Möglichkeit, sich unter Angabe personenbezogener Daten zu
//                     registrieren. Die Daten werden dabei in eine Eingabemaske eingegeben und an uns übermittelt (verschlüsselt) und
//                     gespeichert. Eine Weitergabe der Daten an Dritte findet nicht statt. Folgende Daten werden im Rahmen des
//                     Registrierungsprozesses erhoben:</p>
//                 <ul>
//                     <li>Vorname</li>
//                     <li>Nachname</li>
//                     <li>E-Mail-Adresse</li>
//                 </ul>
//                 <p>Im Zeitpunkt der Registrierung werden zudem folgende Daten gespeichert:</p>
//                 <ul>
//                     <li>Die IP-Adresse des Nutzers</li>
//                     <li>Datum und Uhrzeit der Registrierung</li>
//                 </ul>
//                 <p>2. Rechtsgrundlage für die Datenverarbeitung</p>
//                 <p>Rechtsgrundlage für die Verarbeitung ist, dass die betroffene Person ihre Einwilligung zu der Verarbeitung der
//                     sie betreffenden personenbezogenen Daten für einen oder mehrere bestimmte Zwecke gegeben hat. Insofern ist Art.
//                     6 Abs. 1 lit. a DSGVO i. V. m. Ihrer Einwilligung die Rechtsgrundlage.</p>
//                 <p>3. Empfänger oder Kategorien von Empfängern</p>
//                 <p>Die Registrierung des Nutzers erfolgt auf der Plattform Vertragsmarkt. Um sicher zu stellen, dass Sie sich für
//                     die Erfüllung Ihres Anliegens nicht doppelt registrieren müssen, liegt eine zentrale Benutzerdatenbank bei uns.
//                     Sie können mit Ihren Benutzerdaten auch Verwaltungsleistungen in anderen Kommunen wahrnehmen (nur mit Ihrem
//                     Einverständnis). Eine Weitergabe der Daten an Dritte findet ansonsten nicht statt.</p>
//                 <p>4. Zweck der Datenverarbeitung</p>
//                 <p>Die Registrierung ist erforderlich zur Identifikation des Nutzers und zur Erfüllung der von dem Nutzer
//                     angefragten Aufgaben.</p>
//                 <p>5. Dauer der Speicherung</p>
//                 <p>Die Daten werden gelöscht, sobald sie für die Erreichung des Zweckes ihrer Erhebung nicht mehr erforderlich
//                     sind. Dies ist für die während des Registrierungsvorgangs erhobenen Daten der Fall, wenn die Registrierung auf
//                     unserer Internetseite aufgehoben oder abgeändert wird.</p>
//                 <p>6. Widerspruchs- und Beseitigungsmöglichkeit</p>
//                 <p>Als Nutzer haben Sie jederzeit die Möglichkeit, die Registrierung aufzulösen. Die über Sie gespeicherten Daten
//                     können Sie jederzeit abändern lassen. Für die Ausübung des Widerspruchs reicht eine formlose Nachricht an
//                     info@Vertragsmarkt.de aus.</p>

//             </div>

//             <div>
//                 <div className="text-h5">XIII Kontaktformular </div>

//                 <p>1. Beschreibung und Umfang der Datenverarbeitung</p>
//                 <p>Wir bieten Ihnen auf unserer Internetseite ein Kontaktformular an. Wenn Sie dieses nutzen, werden die von Ihnen
//                     eingegebenen Daten an uns übermittelt und gespeichert. Die Angabe der Daten ist freiwillig. Die Daten werden
//                     ausschließlich für die Bearbeitung Ihrer Anfrage verwendet. Eine Weitergabe der Daten an Dritte findet nicht
//                     statt.</p>
//                 <p>2. Rechtsgrundlage für die Datenverarbeitung</p>
//                 <p>Rechtsgrundlage für die Verarbeitung ist, dass die betroffene Person ihre Einwilligung zu der Verarbeitung der
//                     sie betreffenden personenbezogenen Daten für einen oder mehrere bestimmte Zwecke gegeben hat. Insofern ist Art.
//                     6 Abs. 1 lit. a DSGVO i. V. m. Ihrer Einwilligung die Rechtsgrundlage.</p>
//                 <p>3. Empfänger oder Kategorien von Empfängern</p>
//                 <p>Empfänger der Daten sind ggf. Auftragsverarbeiter, die wir zur Erfüllung unserer vertraglichen Pflichten
//                     einsetzen.</p>
//                 <p>4. Zweck der Datenverarbeitung</p>
//                 <p>Die Verarbeitung der Daten aus dem Kontaktformular erfolgt zur Bearbeitung Ihrer Anfrage.</p>
//                 <p>5. Dauer der Speicherung</p>
//                 <p>Ihre Anfrage über das Kontaktformular wird nicht gespeichert</p>
//             </div>

//             <div>
//                 <div className="text-h5">IX. Rechte der betroffenen Person </div>
//                 <p>1. Auskunftsrecht</p>
//                 <p>Sie können vom Jobportal Vertragsmarkt als verantwortliche Stelle eine Bestätigung darüber verlangen, ob
//                     personenbezogene Daten, die Sie betreffen, von uns verarbeitet werden.</p>
//                 <p>Liegt eine solche Verarbeitung vor, können Sie vom Jobportal Vertragsmarkt über folgende Informationen Auskunft
//                     verlangen:

//                     die Zwecke, zu denen die personenbezogenen Daten verarbeitet werden;
//                     die Kategorien von personenbezogenen Daten, welche verarbeitet werden;
//                     die Empfänger bzw. die Kategorien von Empfängern, gegenüber denen die Sie betreffenden personenbezogenen Daten
//                     offengelegt wurden oder noch offengelegt werden</p>
//                 <p>Die geplante Dauer der Speicherung der Sie betreffenden personenbezogenen Daten oder, falls konkrete Angaben
//                     hierzu nicht möglich sind, Kriterien für die Festlegung der Speicherdauer</p>
//                 <p>Das Bestehen eines Rechts auf Berichtigung oder Löschung der Sie betreffenden personenbezogenen Daten, eines
//                     Rechts auf Einschränkung der Verarbeitung durch das Jobportal Vertragsmarkt oder eines Widerspruchsrechts gegen
//                     diese Verarbeitung;
//                     das Bestehen eines Beschwerderechts bei einer Aufsichtsbehörde.</p>
//                 <p>Alle verfügbaren Informationen über die Herkunft der Daten, wenn die personenbezogenen Daten nicht bei der
//                     betroffenen Person erhoben werden;
//                     das Bestehen einer automatisierten Entscheidungsfindung einschließlich Profiling gemäß Art. 22 Abs. 1 und 4
//                     DSGVO und – zumindest in diesen Fällen – aussagekräftige Informationen über die involvierte Logik sowie die
//                     Tragweite und die angestrebten Auswirkungen einer derartigen Verarbeitung für die betroffene Person.</p>
//                 <p>Ihnen steht das Recht zu, Auskunft darüber zu verlangen, ob die Sie betreffenden personenbezogenen Daten in ein
//                     Drittland oder an eine internationale Organisation übermittelt werden. In diesem Zusammenhang können Sie
//                     verlangen, über die geeigneten Garantien gem. Art. 46 DSGVO im Zusammenhang mit der Übermittlung unterrichtet zu
//                     werden.</p>
//                 <p>2.Recht auf Berichtigung</p>
//                 <p>Sie haben ein Recht auf Berichtigung und/oder Vervollständigung gegenüber dem Jobportal Vertragsmarkt, sofern die
//                     verarbeiteten personenbezogenen Daten, die Sie betreffen, unrichtig oder unvollständig sind. Das Jobportal
//                     Vertragsmarkt hat die Berichtigung unverzüglich vorzunehmen.</p>
//                 <p>3.Recht auf Einschränkung der Verarbeitung</p>
//                 <p>Unter den folgenden Voraussetzungen können Sie die Einschränkung der Verarbeitung der Sie betreffenden
//                     personenbezogenen Daten verlangen:
//                     wenn Sie die Richtigkeit der Sie betreffenden personenbezogenen Daten für eine Dauer bestreiten, die es dem
//                     Jobportal Vertragsmarkt ermöglicht, die Richtigkeit der personenbezogenen Daten zu über</p>
//                 <p>4. Recht auf Löschung</p>
//                 <p>a) Löschungspflicht
//                     Sie können von Vertragsmarkt verlangen, dass die Sie betreffenden personenbezogenen Daten unverzüglich gelöscht
//                     werden, und Vertragsmarkt ist verpflichtet, diese Daten unverzüglich zu löschen, sofern einer der folgenden Gründe
//                     zutrifft:

//                     Die Sie betreffenden personenbezogenen Daten sind für die Zwecke, für die sie erhoben oder auf sonstige Weise
//                     verarbeitet wurden, nicht mehr notwendig.
//                     Sie widerrufen Ihre Einwilligung, auf die sich die Verarbeitung gem. Art. 6 Abs. 1 lit. a oder Art. 9 Abs. 2
//                     lit. a DSGVO stützte, und es fehlt an einer anderweitigen Rechtsgrundlage für die Verarbeitung.
//                     Sie legen gem. Art. 21 Abs. 1 DSGVO Widerspruch gegen die Verarbeitung ein und es liegen keine vorrangigen
//                     berechtigten Gründe für die Verarbeitung vor, oder Sie legen gem. Art. 21 Abs. 2 DSGVO Widerspruch gegen die
//                     Verarbeitung ein.
//                     Die Sie betreffenden personenbezogenen Daten wurden unrechtmäßig verarbeitet.
//                     Die Löschung der Sie betreffenden personenbezogenen Daten ist zur Erfüllung einer rechtlichen Verpflichtung nach
//                     dem Unionsrecht oder dem Recht der Mitgliedstaaten erforderlich, dem Vertragsmarkt unterliegt.
//                     Die Sie betreffenden personenbezogenen Daten wurden in Bezug auf angebotene Dienste der Informationsgesellschaft
//                     gemäß Art. 8 Abs. 1 DSGVO erhoben.</p>
//                 <p>b) Information an Dritte</p>
//                 <p>Hat Vertragsmarkt die Sie betreffenden personenbezogenen Daten öffentlich gemacht und ist sie gem. Art. 17 Abs. 1
//                     DSGVO zu deren Löschung verpflichtet, so trifft Vertragsmarkt unter Berücksichtigung der verfügbaren Technologie
//                     und der Implementierungskosten angemessene Maßnahmen, auch technischer Art, um für die Datenverarbeitung
//                     Verantwortliche, die die personenbezogenen Daten verarbeiten, darüber zu informieren, dass Sie als betroffene
//                     Person von ihnen die Löschung aller Links zu diesen personenbezogenen Daten oder von Kopien oder Replikationen
//                     dieser personenbezogenen Daten verlangt haben.</p>
//                 <p>c) Ausnahmen</p>
//                 <p>Das Recht auf Löschung besteht nicht, soweit die Verarbeitung erforderlich ist:
//                     zur Ausübung des Rechts auf freie Meinungsäußerung und Information;
//                     zur Erfüllung einer rechtlichen Verpflichtung, die die Verarbeitung nach dem Recht der Union oder der
//                     Mitgliedstaaten, dem Vertragsmarkt unterliegt, erfordert, oder zur Wahrnehmung einer Aufgabe, die im öffentlichen
//                     Interesse liegt oder in Ausübung öffentlicher Gewalt erfolgt, die Vertragsmarkt übertragen wurde;
//                     aus Gründen des öffentlichen Interesses im Bereich der öffentlichen Gesundheit gemäß Art. 9 Abs. 2 lit. h und i
//                     sowie Art. 9 Abs. 3 DSGVO;
//                     für im öffentlichen Interesse liegende Archivzwecke, wissenschaftliche oder historische Forschungszwecke oder
//                     für statistische Zwecke gem. Art. 89 Abs. 1 DSGVO, soweit das unter Abschnitt a) genannte Recht voraussichtlich
//                     die Verwirklichung der Ziele dieser Verarbeitung unmöglich macht oder ernsthaft beeinträchtigt, oder
//                     zur Geltendmachung, Ausübung oder Verteidigung von Rechtsansprüchen.

//                 </p>

//                 <p>5. Recht auf Unterrichtung</p>
//                 <p>Haben Sie das Recht auf Berichtigung, Löschung oder Einschränkung der Verarbeitung gegenüber Vertragsmarkt
//                     geltend gemacht, ist diese verpflichtet, allen Empfängern, denen die Sie betreffenden personenbezogenen Daten
//                     offengelegt wurden, diese Berichtigung oder Löschung der Daten oder Einschränkung der Verarbeitung mitzuteilen,
//                     es sei denn, dies erweist sich als unmöglich oder ist mit einem unverhältnismäßigen Aufwand verbunden.
//                     Ihnen steht gegenüber Vertragsmarkt das Recht zu, über diese Empfänger unterrichtet zu werden.</p>
//                 <p>6. Recht auf Datenübertragbarkeit</p>
//                 <p> Sie haben das Recht, die Sie betreffenden personenbezogenen Daten, die Sie Vertragsmarkt bereitgestellt haben,
//                     in einem strukturierten, gängigen und maschinenlesbaren Format zu erhalten. Außerdem haben Sie das Recht, diese
//                     Daten einem anderen Verantwortlichen ohne Behinderung durch Vertragsmarkt, der die personenbezogenen Daten
//                     bereitgestellt wurden, zu übermitteln, sofern

//                     die Verarbeitung auf einer Einwilligung gem. Art. 6 Abs. 1 lit. a DSGVO oder Art. 9 Abs. 2 lit. a DSGVO oder auf
//                     einem Vertrag gem. Art. 6 Abs. 1 lit. b DSGVO beruht und
//                     die Verarbeitung mithilfe automatisierter Verfahren erfolgt.

//                     In Ausübung dieses Rechts haben Sie ferner das Recht, zu erwirken, dass die Sie betreffenden personenbezogenen
//                     Daten direkt von einem Verantwortlichen einem anderen Verantwortlichen übermittelt werden, soweit dies technisch
//                     machbar ist. Freiheiten und Rechte anderer Personen dürfen hierdurch nicht beeinträchtigt werden.
//                     Das Recht auf Datenübertragbarkeit gilt nicht für eine Verarbeitung personenbezogener Daten, die für die
//                     Wahrnehmung einer Aufgabe erforderlich ist, die im öffentlichen Interesse liegt oder in Ausübung öffentlicher
//                     Gewalt erfolgt, die dem Verantwortlichen übertragen wurde.</p>
//                 <p>7. Widerspruchsrecht</p>
//                 <p>Sie haben das Recht, aus Gründen, die sich aus Ihrer besonderen Situation ergeben, jederzeit gegen die
//                     Verarbeitung der Sie betreffenden personenbezogenen Daten, die aufgrund von Art. 6 Abs. 1 lit. e oder f DSGVO
//                     erfolgt, Widerspruch einzulegen; dies gilt auch für ein auf diese Bestimmungen gestütztes Profiling.
//                     Vertragsmarkt verarbeitet die Sie betreffenden personenbezogenen Daten nicht mehr, es sei denn, sie kann zwingende
//                     schutzwürdige Gründe für die Verarbeitung nachweisen, die Ihre Interessen, Rechte und Freiheiten überwiegen,
//                     oder die Verarbeitung dient der Geltendmachung, Ausübung oder Verteidigung von Rechtsansprüchen.
//                     Werden die Sie betreffenden personenbezogenen Daten verarbeitet, um Direktwerbung zu betreiben, haben Sie das
//                     Recht, jederzeit Widerspruch gegen die Verarbeitung der Sie betreffenden personenbezogenen Daten zum Zwecke
//                     derartiger Werbung einzulegen; </p>
//                 <p>8. Recht auf Widerruf der datenschutzrechtlichen Einwilligungserklärung</p>
//                 <p>Sie haben das Recht, Ihre datenschutzrechtliche Einwilligungserklärung jederzeit zu widerrufen. Durch den
//                     Widerruf der Einwilligung wird die Rechtmäßigkeit der aufgrund der Einwilligung bis zum Widerruf erfolgten
//                     Verarbeitung nicht berührt.</p>
//                 <p>9. Automatisierte Entscheidung im Einzelfall einschließlich Profiling</p>
//                 <p>Sie haben das Recht, nicht einer ausschließlich auf einer automatisierten Verarbeitung – einschließlich
//                     Profiling – beruhenden Entscheidung unterworfen zu werden, die Ihnen gegenüber rechtliche Wirkung entfaltet oder
//                     Sie in ähnlicher Weise erheblich beeinträchtigt. Dies gilt nicht, wenn die Entscheidung</p>
//                 <ul>
//                     <li>für den Abschluss oder die Erfüllung eines Vertrags zwischen Ihnen und Vertragsmarkt erforderlich ist,</li>
//                     <li>aufgrund von Rechtsvorschriften der Union oder der Mitgliedstaaten, denen Vertragsmarkt unterliegt, zulässig
//                         ist und diese Rechtsvorschriften angemessene Maßnahmen zur Wahrung Ihrer Rechte und Freiheiten sowie Ihrer
//                         berechtigten Interessen enthalten oder</li>
//                     <li>mit Ihrer ausdrücklichen Einwilligung erfolgt.</li>
//                 </ul>
//                 <p>Allerdings dürfen diese Entscheidungen nicht auf besonderen Kategorien personenbezogener Daten nach Art. 9 Abs.
//                     1 DSGVO beruhen, sofern nicht Art. 9 Abs. 2 lit. a oder g DSGVO gilt und angemessene Maßnahmen zum Schutz der
//                     Rechte und Freiheiten sowie Ihrer berechtigten Interessen getroffen wurden.</p>
//                 <p>Hinsichtlich der in (1) und (3) genannten Fälle trifft Vertragsmarkt angemessene Maßnahmen, um die Rechte und
//                     Freiheiten sowie Ihre berechtigten Interessen zu wahren, wozu mindestens das Recht auf Erwirkung des Eingreifens
//                     einer Person seitens des Verantwortlichen, auf Darlegung des eigenen Standpunkts und auf Anfechtung der
//                     Entscheidung gehört.</p>
//                 <p>10. Recht auf Beschwerde bei einer Aufsichtsbehörde</p>
//                 <p>Unbeschadet eines anderweitigen verwaltungsrechtlichen oder gerichtlichen Rechtsbehelfs steht Ihnen das Recht
//                     auf Beschwerde bei einer Aufsichtsbehörde, insbesondere in dem Mitgliedstaat Ihres Aufenthaltsorts, Ihres
//                     Arbeitsplatzes oder des Orts des mutmaßlichen Verstoßes, zu, wenn Sie der Ansicht sind, dass die Verarbeitung
//                     der Sie betreffenden personenbezogenen Daten gegen die DSGVO verstößt.</p>
//                 <p>Die Aufsichtsbehörde, bei der die Beschwerde eingereicht wurde, unterrichtet den Beschwerdeführer über den
//                     Stand und die Ergebnisse der Beschwerde einschließlich der Möglichkeit eines gerichtlichen Rechtsbehelfs nach
//                     Art. 78 DSGVO.</p>
//             </div>

//             {/*
// <div-actions align="left" className="q-px-lg">
// <div style="display: flex; justify-content: space-between; width: 100%; margin-top: 5%;">
//     <div className="q-gutter-sm">
//       <q-btn label="Zurück" @click="$router.go(-1)" />
//     </div>

//     <div className="q-gutter-sm">
//       <q-btn label="Weiter" @click="$router.go(+1)" />
//     </div>
//   </div>
// </div-actions>

// <!-- <div-actions align="right">
//     <q-btn label="Accept" @click="acceptPrivacyPolicy" />
//     <q-btn label="Decline" @click="declinePrivacyPolicy" color="negative" />
//   </div-actions> --> */}
//         </div>

//     );
// }
