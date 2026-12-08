"use client";

import { type FormState, saveOfferAction } from "@/actions/offer-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	CONDITIONS,
	EXCLUDED_AREAS,
	OFFER_FEE_PERCENT,
	OFFER_TYPES,
	OFFER_TYPE_KEYS,
	type OfferType,
	PAYMENT_METHODS,
	PRICE_UNIT_LABEL,
	type PriceUnit,
	RIGHTS,
	isOfferType,
} from "@/lib/offers-shared";
import { ImageUploader } from "@/ui/marketplace/image-uploader";
import { useActionState, useState } from "react";

export type OfferFormValues = Record<string, string | undefined>;

const FieldError = ({ errors }: { errors?: string[] }) =>
	errors?.length ? <p className="text-sm text-destructive">{errors[0]}</p> : null;

const Hint = ({ children }: { children: React.ReactNode }) => (
	<p className="text-xs text-muted-foreground">{children}</p>
);

const selectClass = "h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-sm";

export function OfferForm({ initial = {} }: { initial?: OfferFormValues }) {
	const [state, action, pending] = useActionState<FormState, FormData>(saveOfferAction, undefined);
	const values: OfferFormValues = { ...initial, ...state?.values };
	const errors = state?.fieldErrors ?? {};
	const [type, setType] = useState<OfferType>(isOfferType(values.type) ? values.type : "miete");
	const config = OFFER_TYPES[type];
	const [unit, setUnit] = useState<PriceUnit>(
		config.units.includes(values.priceUnit as PriceUnit)
			? (values.priceUnit as PriceUnit)
			: (config.units[0] as PriceUnit),
	);
	const [uploading, setUploading] = useState(false);
	const busy = pending || uploading;

	function changeType(next: OfferType) {
		setType(next);
		setUnit(OFFER_TYPES[next].units[0] as PriceUnit);
	}

	return (
		<form action={action} className="grid max-w-2xl gap-6">
			{values.id && <input type="hidden" name="id" value={values.id} />}

			<fieldset className="grid gap-2">
				<legend className="mb-2 font-medium">Welchen Vertrag möchtest du anbieten?</legend>
				<div className="grid gap-2 sm:grid-cols-2">
					{OFFER_TYPE_KEYS.map((key) => (
						<label
							key={key}
							className={`cursor-pointer rounded-lg border p-3 text-sm ${type === key ? "border-neutral-900 dark:border-neutral-100" : ""}`}
						>
							<input
								type="radio"
								name="type"
								value={key}
								checked={type === key}
								onChange={() => changeType(key)}
								className="sr-only"
							/>
							<span className="font-semibold">{OFFER_TYPES[key].label}</span>
							<span className="block text-muted-foreground">{OFFER_TYPES[key].examples}</span>
						</label>
					))}
				</div>
				<Hint>
					Es entsteht ein {config.contract} nach {config.law}. Den Vertragstext stellen wir aus festen,
					standardisierten Bausteinen zusammen; Vertragsmarkt berät nicht rechtlich.
				</Hint>
			</fieldset>

			<div className="grid gap-2">
				<Label htmlFor="title">Titel</Label>
				<Input
					id="title"
					name="title"
					defaultValue={values.title}
					placeholder="z. B. Gaming-PC zu vermieten"
				/>
				<FieldError errors={errors.title} />
			</div>

			<div className="grid gap-2">
				<Label htmlFor="description">
					{config.item ? "Beschreibung des Gegenstands" : "Beschreibung der Leistung"}
				</Label>
				<textarea
					id="description"
					name="description"
					rows={6}
					defaultValue={values.description}
					className="rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm"
					placeholder={
						config.item
							? "Was genau? Marke, Modell, Zubehör, Besonderheiten"
							: "Was genau leistest du, in welchem Umfang (z. B. 4 Stunden pro Monat), wo?"
					}
				/>
				<Hint>Dieser Text wird wörtlich Teil des Vertrags. Beschreibe ihn genau und wahrheitsgemäß.</Hint>
				<FieldError errors={errors.description} />
			</div>

			<div className="grid gap-4 sm:grid-cols-2">
				<div className="grid gap-2">
					<Label htmlFor="city">Ort</Label>
					<Input id="city" name="city" defaultValue={values.city} placeholder="z. B. Dresden" />
					<FieldError errors={errors.city} />
				</div>
				<div className="grid gap-2">
					<Label htmlFor="handover">{config.item ? "Übergabe" : "Ort der Leistung"} (optional)</Label>
					<Input
						id="handover"
						name="handover"
						defaultValue={values.handover}
						placeholder={
							config.item ? "z. B. Abholung in Dresden-Neustadt" : "z. B. bei dir zu Hause oder online"
						}
					/>
				</div>
			</div>

			{config.item && (
				<div className="grid gap-4 sm:grid-cols-2">
					<div className="grid gap-2">
						<Label htmlFor="condition">Zustand</Label>
						<select
							id="condition"
							name="condition"
							defaultValue={values.condition ?? ""}
							className={selectClass}
						>
							<option value="" disabled>
								Bitte wählen
							</option>
							{Object.entries(CONDITIONS).map(([k, label]) => (
								<option key={k} value={k}>
									{label}
								</option>
							))}
						</select>
						<FieldError errors={errors.condition} />
					</div>
					<div className="grid gap-2">
						<Label htmlFor="knownDefects">Bekannte Mängel (optional)</Label>
						<Input id="knownDefects" name="knownDefects" defaultValue={values.knownDefects} />
					</div>
				</div>
			)}

			{type === "tausch" ? (
				<div className="grid gap-2">
					<Label htmlFor="exchangeWanted">Was möchtest du dafür haben?</Label>
					<Input id="exchangeWanted" name="exchangeWanted" defaultValue={values.exchangeWanted} />
					<FieldError errors={errors.exchangeWanted} />
					<input type="hidden" name="priceUnit" value="keiner" />
				</div>
			) : type === "leihe" ? (
				<input type="hidden" name="priceUnit" value="keiner" />
			) : (
				<div className="grid gap-4 sm:grid-cols-2">
					<div className="grid gap-2">
						<Label htmlFor="priceUnit">Abrechnung</Label>
						<select
							id="priceUnit"
							name="priceUnit"
							value={unit}
							onChange={(e) => setUnit(e.target.value as PriceUnit)}
							className={selectClass}
						>
							{config.units.map((u) => (
								<option key={u} value={u}>
									{u === "einmalig" ? "Einmaliger Preis" : `Preis ${PRICE_UNIT_LABEL[u]}`}
								</option>
							))}
						</select>
					</div>
					<div className="grid gap-2">
						<Label htmlFor="price">Preis (€)</Label>
						<Input
							id="price"
							name="price"
							inputMode="decimal"
							placeholder="75,00"
							defaultValue={values.price}
						/>
						<FieldError errors={errors.price} />
					</div>
					<div className="grid gap-2">
						<Label htmlFor="paymentMethod">Zahlungsweise</Label>
						<select
							id="paymentMethod"
							name="paymentMethod"
							defaultValue={values.paymentMethod ?? "ueberweisung"}
							className={selectClass}
						>
							{Object.entries(PAYMENT_METHODS).map(([k, label]) => (
								<option key={k} value={k}>
									{label}
								</option>
							))}
						</select>
						<Hint>Dein Vertragspartner zahlt direkt an dich, nicht an Vertragsmarkt.</Hint>
					</div>
					{type === "miete" && (
						<div className="grid gap-2">
							<Label htmlFor="deposit">Kaution (€, optional)</Label>
							<Input id="deposit" name="deposit" inputMode="decimal" defaultValue={values.deposit} />
							<FieldError errors={errors.deposit} />
						</div>
					)}
				</div>
			)}

			{unit === "monatlich" && type !== "leihe" && type !== "tausch" && (
				<div className="grid gap-4 sm:grid-cols-2">
					<div className="grid gap-2">
						<Label htmlFor="minTermMonths">Mindestlaufzeit (Monate)</Label>
						<Input
							id="minTermMonths"
							name="minTermMonths"
							inputMode="numeric"
							defaultValue={values.minTermMonths ?? "1"}
						/>
						<Hint>1 bis 24 Monate. Danach läuft der Vertrag weiter, bis jemand kündigt.</Hint>
						<FieldError errors={errors.minTermMonths} />
					</div>
					<div className="grid gap-2">
						<Label htmlFor="noticeWeeks">Kündigungsfrist</Label>
						<select
							id="noticeWeeks"
							name="noticeWeeks"
							defaultValue={values.noticeWeeks ?? "4"}
							className={selectClass}
						>
							<option value="2">2 Wochen</option>
							<option value="4">4 Wochen</option>
						</select>
					</div>
				</div>
			)}

			{(type === "leihe" || (type === "miete" && unit === "taeglich")) && (
				<div className="grid gap-2 sm:max-w-xs">
					<Label htmlFor="maxDays">Längste Dauer (Tage)</Label>
					<Input id="maxDays" name="maxDays" inputMode="numeric" defaultValue={values.maxDays ?? "14"} />
					<Hint>Den genauen Zeitraum wählt dein Vertragspartner bei der Anfrage, höchstens 90 Tage.</Hint>
					<FieldError errors={errors.maxDays} />
				</div>
			)}

			{type === "werk" && (
				<div className="grid gap-4 sm:grid-cols-2">
					<div className="grid gap-2">
						<Label htmlFor="deliveryDays">Fertig nach (Tagen)</Label>
						<Input
							id="deliveryDays"
							name="deliveryDays"
							inputMode="numeric"
							defaultValue={values.deliveryDays ?? "14"}
						/>
						<FieldError errors={errors.deliveryDays} />
					</div>
					<div className="grid gap-2">
						<Label htmlFor="rights">Nutzungsrechte am Ergebnis</Label>
						<select
							id="rights"
							name="rights"
							defaultValue={values.rights ?? "einfach"}
							className={selectClass}
						>
							{Object.entries(RIGHTS).map(([k, label]) => (
								<option key={k} value={k}>
									{label}
								</option>
							))}
						</select>
						<FieldError errors={errors.rights} />
					</div>
				</div>
			)}

			<div className="grid gap-2">
				<span className="text-sm font-medium">Bilder (optional)</span>
				<ImageUploader
					initial={values.images ? values.images.split(",").filter(Boolean) : []}
					onBusyChange={setUploading}
				/>
			</div>

			<div className="grid gap-3 rounded-lg border p-4 text-sm">
				<p className="font-semibold">Vor dem Veröffentlichen</p>
				<label className="flex items-start gap-2">
					<input
						type="checkbox"
						name="private"
						defaultChecked={!!values.private}
						className="mt-0.5 h-4 w-4"
					/>
					<span>
						Ich biete als <strong>Privatperson</strong> an, nicht im Rahmen einer gewerblichen oder
						selbstständigen beruflichen Tätigkeit (§ 13 BGB). Gewerbliche Anbieter sind derzeit nicht
						zugelassen.
					</span>
				</label>
				<FieldError errors={errors.private} />
				<label className="flex items-start gap-2">
					<input type="checkbox" name="allowed" className="mt-0.5 h-4 w-4" />
					<span>
						Mein Angebot ist erlaubt, ich darf darüber verfügen, und es betrifft keinen dieser
						ausgeschlossenen Bereiche: {EXCLUDED_AREAS.map((a) => a.label).join("; ")}.
					</span>
				</label>
				<FieldError errors={errors.allowed} />
				<p className="text-muted-foreground">
					Das Einstellen ist kostenlos. Nimmst du eine Anfrage an, zahlst du Vertragsmarkt {OFFER_FEE_PERCENT}
					&nbsp;% des Vertragswerts (bei Monatsverträgen über die Mindestlaufzeit, mindestens 0,50&nbsp;€).
					Leihe und Tausch sind kostenlos.
				</p>
			</div>

			{state?.error && (
				<p role="alert" className="text-sm text-destructive">
					{state.error}
				</p>
			)}
			<div className="flex flex-wrap gap-3">
				<Button type="submit" name="intent" value="publish" disabled={busy}>
					Speichern & veröffentlichen
				</Button>
				<Button type="submit" name="intent" value="draft" variant="outline" disabled={busy}>
					Als Entwurf speichern
				</Button>
			</div>
		</form>
	);
}
