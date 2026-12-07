"use client";

import { type ContractFormState, saveContractAction } from "@/actions/contract-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	CATEGORIES,
	CATEGORY_KEYS,
	type CategoryKey,
	MOBILE_PROVIDERS,
	PLATFORM_FEE_PERCENT,
	categoryOf,
	formatEuro,
	isCategory,
	parseEuroToCents,
	platformFee,
	sellerPayout,
	transferInfo,
} from "@/lib/marketplace-shared";
import { ImageUploader } from "@/ui/marketplace/image-uploader";
import { InfoDot } from "@/ui/marketplace/info-dot";
import { TransferNotice } from "@/ui/marketplace/transfer-notice";
import { useActionState, useState } from "react";

export type ContractFormValues = {
	id?: string;
	category?: string;
	provider?: string;
	tariff?: string;
	city?: string;
	monthlyFee?: string;
	remainingMonths?: string;
	dataVolume?: string;
	description?: string;
	price?: string;
	contractNumber?: string;
	/** "on" when the number is shown publicly */
	showNumber?: string;
	/** "on" when the seller has already committed to the transfer */
	commitment?: string;
	/** Keys of the uploaded images, comma separated */
	images?: string;
};

const OTHER_PROVIDER = "__other";

const FieldError = ({ errors }: { errors?: string[] }) =>
	errors?.length ? <p className="text-sm text-destructive">{errors[0]}</p> : null;

export function ContractForm({
	initial = {},
	payoutsEnabled,
}: {
	initial?: ContractFormValues;
	payoutsEnabled: boolean;
}) {
	const [state, action, pending] = useActionState<ContractFormState, FormData>(saveContractAction, undefined);
	const values: ContractFormValues = { ...initial, ...state?.values };
	const errors = state?.fieldErrors ?? {};
	const [price, setPrice] = useState(values.price ?? "");
	const [category, setCategory] = useState<CategoryKey>(
		isCategory(values.category) ? values.category : "mobilfunk",
	);
	const [provider, setProvider] = useState(values.provider ?? "");
	// A mobile provider that is not in the list is typed in
	const [otherProvider, setOtherProvider] = useState(
		!!values.provider && !(MOBILE_PROVIDERS as readonly string[]).includes(values.provider),
	);
	const [uploading, setUploading] = useState(false);
	const config = categoryOf(category);
	const isMobile = category === "mobilfunk";
	const info = transferInfo({ category, provider });
	const priceCents = parseEuroToCents(price);
	const busy = pending || uploading;

	function changeCategory(next: CategoryKey) {
		// A mobile network is picked from a list, everything else is typed in
		if ((next === "mobilfunk") !== isMobile) {
			setProvider("");
			setOtherProvider(false);
		}
		setCategory(next);
	}

	return (
		<form action={action} className="grid max-w-2xl gap-6" noValidate>
			{initial.id && <input type="hidden" name="id" value={initial.id} />}

			<TransferNotice />

			<fieldset className="grid gap-2">
				<legend className="mb-1 text-sm font-medium">Was für einen Vertrag verkaufst du?</legend>
				<div className="flex flex-wrap gap-2">
					{CATEGORY_KEYS.map((key) => (
						<label
							key={key}
							className={`cursor-pointer rounded-full border px-4 py-1.5 text-sm transition-colors ${
								category === key
									? "border-neutral-900 dark:border-neutral-100 bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900"
									: "hover:border-neutral-400"
							}`}
						>
							<input
								type="radio"
								name="category"
								value={key}
								checked={category === key}
								onChange={() => changeCategory(key)}
								className="sr-only"
							/>
							{CATEGORIES[key].label}
						</label>
					))}
				</div>
				<p className="text-sm text-neutral-600 dark:text-neutral-400">{config.examples}</p>
				<FieldError errors={errors.category} />
			</fieldset>

			<div className="grid gap-4 sm:grid-cols-2">
				<div className="grid gap-2">
					<Label htmlFor="provider">Anbieter</Label>
					{isMobile ? (
						<>
							<select
								id="provider"
								value={otherProvider ? OTHER_PROVIDER : provider}
								onChange={(e) => {
									const next = e.target.value;
									setOtherProvider(next === OTHER_PROVIDER);
									setProvider(next === OTHER_PROVIDER ? "" : next);
								}}
								className="h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-sm"
								required
							>
								<option value="" disabled>
									Bitte wählen
								</option>
								{MOBILE_PROVIDERS.map((p) => (
									<option key={p} value={p}>
										{p}
									</option>
								))}
								<option value={OTHER_PROVIDER}>Anderer Anbieter …</option>
							</select>
							{otherProvider ? (
								<Input
									name="provider"
									aria-label="Name des Anbieters"
									placeholder="Name deines Mobilfunkanbieters"
									value={provider}
									onChange={(e) => setProvider(e.target.value)}
								/>
							) : (
								<input type="hidden" name="provider" value={provider} />
							)}
						</>
					) : (
						<Input
							id="provider"
							name="provider"
							placeholder={config.providerPlaceholder}
							value={provider}
							onChange={(e) => setProvider(e.target.value)}
						/>
					)}
					<FieldError errors={errors.provider} />
				</div>
				<div className="grid gap-2">
					<Label htmlFor="tariff">{isMobile ? "Tarif" : "Bezeichnung des Vertrags"}</Label>
					<Input
						id="tariff"
						name="tariff"
						placeholder={config.tariffPlaceholder}
						defaultValue={values.tariff}
					/>
					<FieldError errors={errors.tariff} />
				</div>
				<div className="grid gap-2">
					<Label htmlFor="monthlyFee">
						{isMobile ? "Monatliche Grundgebühr (€)" : "Kosten pro Monat (€)"}
					</Label>
					<Input
						id="monthlyFee"
						name="monthlyFee"
						inputMode="decimal"
						placeholder="39,99"
						defaultValue={values.monthlyFee}
					/>
					{!isMobile && (
						<p className="text-xs text-neutral-600 dark:text-neutral-400">
							Bei Jahres- oder Quartalsbeiträgen rechne den Betrag auf einen Monat um.
						</p>
					)}
					<FieldError errors={errors.monthlyFee} />
				</div>
				<div className="grid gap-2">
					<Label htmlFor="remainingMonths">
						Restlaufzeit (Monate)
						<InfoDot label="Wie wird die Restlaufzeit berechnet?">
							Trage die Restlaufzeit von heute ein. Die Restlaufzeit wird automatisch im Lauf der Zeit
							heruntergerechnet: Ist dein Vertrag einen Monat online, zeigen wir Käufern einen Monat weniger
							an. Bei 0 Monaten nehmen wir den Vertrag automatisch vom Marktplatz. Du musst nichts
							nachpflegen.
						</InfoDot>
					</Label>
					<Input
						id="remainingMonths"
						name="remainingMonths"
						type="number"
						min={1}
						max={48}
						placeholder="14"
						defaultValue={values.remainingMonths}
					/>
					<FieldError errors={errors.remainingMonths} />
				</div>
				{config.hasCity && (
					<div className="grid gap-2 sm:col-span-2">
						<Label htmlFor="city">Ort (optional)</Label>
						<Input id="city" name="city" placeholder="z. B. Dresden" defaultValue={values.city} />
						<FieldError errors={errors.city} />
					</div>
				)}
				<div className="grid gap-2 sm:col-span-2">
					<Label htmlFor="contractNumber">
						{config.numberLabel}
						{!isMobile && " (optional)"}
					</Label>
					<Input
						id="contractNumber"
						name="contractNumber"
						inputMode={isMobile ? "tel" : "text"}
						autoComplete="off"
						placeholder={isMobile ? "z. B. 0177 1234567" : undefined}
						defaultValue={values.contractNumber}
					/>
					{!isMobile && (
						<p className="text-xs text-neutral-600 dark:text-neutral-400">
							Wir zeigen sie nicht öffentlich. Der Käufer sieht sie erst nach dem Kauf.
						</p>
					)}
					<FieldError errors={errors.contractNumber} />
					{isMobile && (
						<label className="flex items-start gap-2 text-sm">
							<input
								type="checkbox"
								name="showNumber"
								defaultChecked={values.showNumber === "on"}
								className="mt-1"
							/>
							<span>
								Rufnummer öffentlich anzeigen. Besondere Nummern (z. B. Wunsch- oder Schnapszahlen) können
								mehr wert sein: Käufer sehen sie dann schon vor dem Kauf. Ohne Haken zeigen wir die Nummer nur
								gekürzt (z. B. 0177 22•••45), die vollständige Nummer sieht der Käufer erst nach dem Kauf.
							</span>
						</label>
					)}
				</div>
				{config.hasData && (
					<div className="grid gap-2 sm:col-span-2">
						<Label htmlFor="dataVolume">Datenvolumen (optional)</Label>
						<Input
							id="dataVolume"
							name="dataVolume"
							placeholder="z. B. 40 GB, 5G"
							defaultValue={values.dataVolume}
						/>
						<FieldError errors={errors.dataVolume} />
					</div>
				)}
				<div className="grid gap-2 sm:col-span-2">
					<Label htmlFor="description">Beschreibung (optional)</Label>
					<textarea
						id="description"
						name="description"
						rows={5}
						placeholder={
							isMobile
								? "Enthaltene Leistungen, Rufnummernmitnahme, Besonderheiten …"
								: "Was ist enthalten, was gilt für die Übernahme, Besonderheiten …"
						}
						defaultValue={values.description}
						className="rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm"
					/>
					<FieldError errors={errors.description} />
				</div>
			</div>

			<fieldset className="grid gap-3 rounded-lg border p-4">
				<legend className="px-1 font-medium">Bilder (optional)</legend>
				<p className="text-sm text-neutral-600 dark:text-neutral-400">
					{isMobile
						? "z. B. ein Foto der SIM-Karte oder ein Screenshot der Vertragsübersicht (ohne persönliche Daten)."
						: "z. B. die Mitgliedskarte, das Gelände oder die Vertragsübersicht (ohne persönliche Daten)."}{" "}
					Das erste Bild ist das Titelbild.
				</p>
				<ImageUploader
					initial={values.images ? values.images.split(",").filter(Boolean) : []}
					onBusyChange={setUploading}
				/>
			</fieldset>

			<fieldset className="grid gap-3 rounded-lg border p-4">
				<legend className="px-1 font-medium">Preis</legend>
				<div className="grid gap-2 sm:max-w-xs">
					<Label htmlFor="price">Verkaufspreis (€)</Label>
					<Input
						id="price"
						name="price"
						inputMode="decimal"
						placeholder="50,00"
						value={price}
						onChange={(e) => setPrice(e.target.value)}
					/>
					<FieldError errors={errors.price} />
				</div>
				<p className="text-sm text-neutral-600 dark:text-neutral-400">
					Das Einstellen ist kostenlos. Nur wenn dein Vertrag verkauft wird, behält Vertragsmarkt{" "}
					{PLATFORM_FEE_PERCENT}&nbsp;% vom Verkaufspreis ein.
				</p>
				{priceCents !== null && priceCents > 0 && (
					<dl className="grid max-w-xs grid-cols-[1fr,auto] gap-x-4 gap-y-1 text-sm tabular-nums">
						<dt>Käufer zahlt</dt>
						<dd className="text-right">{formatEuro(priceCents)}</dd>
						<dt>Gebühr ({PLATFORM_FEE_PERCENT}&nbsp;%)</dt>
						<dd className="text-right">−{formatEuro(platformFee(priceCents))}</dd>
						<dt className="font-semibold">Du erhältst</dt>
						<dd className="text-right font-semibold">{formatEuro(sellerPayout(priceCents))}</dd>
					</dl>
				)}
			</fieldset>

			<fieldset className="grid gap-3 rounded-lg border p-4">
				<legend className="px-1 font-medium">Übertragung nach dem Verkauf</legend>
				{isMobile && !provider ? (
					<p className="text-sm text-neutral-600 dark:text-neutral-400">
						Wähle einen Anbieter, dann zeigen wir dir, wie die Vertragsübernahme abläuft.
					</p>
				) : (
					<div className="grid gap-1 text-sm text-neutral-700 dark:text-neutral-300">
						<p>
							Nach dem Verkauf schreibst du den Vertrag auf den Käufer um
							{provider ? ` (Vertragsübernahme bei ${provider})` : ""}. Wir informieren dich per E-Mail,
							sobald dein Vertrag verkauft ist.
						</p>
						<p>{info.sellerSteps}</p>
						{info.transferFee !== null && (
							<p>
								Der Käufer zahlt {provider} dafür einmalig {formatEuro(info.transferFee)}.
							</p>
						)}
						{info.transferUrl && (
							<p>
								<a
									href={info.transferUrl}
									target="_blank"
									rel="noopener noreferrer"
									className="font-medium underline"
								>
									{info.transferLabel}
								</a>
							</p>
						)}
					</div>
				)}
				<label className="flex items-start gap-2 text-sm">
					<input
						type="checkbox"
						name="commitment"
						defaultChecked={values.commitment === "on"}
						className="mt-1"
					/>
					<span>
						Ich bin Inhaber dieses Vertrags und verpflichte mich, ihn nach dem Verkauf per offizieller
						Vertragsübernahme auf den Käufer umzuschreiben.
					</span>
				</label>
				<FieldError errors={errors.commitment} />
			</fieldset>

			{state?.error && (
				<p role="alert" className="text-sm text-destructive">
					{state.error}
				</p>
			)}

			<div className="flex flex-wrap gap-3">
				<Button type="submit" name="intent" value="publish" disabled={busy}>
					{payoutsEnabled ? "Speichern & veröffentlichen" : "Speichern & Auszahlung festlegen"}
				</Button>
				<Button type="submit" name="intent" value="draft" variant="outline" disabled={busy}>
					Als Entwurf speichern
				</Button>
			</div>
			{uploading && (
				<p className="-mt-3 text-sm text-neutral-600 dark:text-neutral-400">Bilder werden hochgeladen …</p>
			)}
			{!payoutsEnabled && (
				<p className="-mt-3 text-sm text-neutral-600 dark:text-neutral-400">
					Bevor dein Vertrag online geht, sagst du uns einmalig, wohin wir dir den Verkaufserlös überweisen
					sollen (IBAN oder PayPal).
				</p>
			)}
		</form>
	);
}
