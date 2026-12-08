"use client";

import { type FormState, requestAction } from "@/actions/offer-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { type TemplateOffer, renderTerms } from "@/lib/contract-templates";
import { OFFER_TYPES, REQUEST_DAYS, daysBetween, todayIso } from "@/lib/offers-shared";
import { useActionState, useState } from "react";

export function RequestForm({
	offerId,
	offer,
	providerName,
	customerName,
}: {
	offerId: string;
	offer: TemplateOffer;
	providerName: string;
	customerName: string;
}) {
	const [state, action, pending] = useActionState<FormState, FormData>(requestAction, undefined);
	const values = state?.values ?? {};
	const today = todayIso();
	const needsPeriod = offer.type === "leihe" || (offer.type === "miete" && offer.priceUnit === "taeglich");
	const [startDate, setStartDate] = useState(values.startDate ?? "");
	const [endDate, setEndDate] = useState(values.endDate ?? "");
	const [customerItem, setCustomerItem] = useState(values.customerItem ?? "");
	const days = needsPeriod && startDate && endDate ? daysBetween(startDate, endDate) : undefined;
	const t = OFFER_TYPES[offer.type];

	const terms = renderTerms(offer, {
		providerName,
		customerName,
		startDate: startDate || null,
		endDate: endDate || null,
		customerItem: customerItem || "[dein Tauschgegenstand]",
		days,
	});

	return (
		<form action={action} className="grid gap-4">
			<input type="hidden" name="offerId" value={offerId} />
			<div className="grid gap-3 sm:grid-cols-2">
				{offer.type !== "kauf" && offer.type !== "tausch" && (
					<div className="grid gap-1">
						<Label htmlFor="startDate">{needsPeriod ? "Von" : "Gewünschter Beginn"}</Label>
						<Input
							id="startDate"
							name="startDate"
							type="date"
							min={today}
							value={startDate}
							onChange={(e) => setStartDate(e.target.value)}
							required={needsPeriod}
						/>
					</div>
				)}
				{needsPeriod && (
					<div className="grid gap-1">
						<Label htmlFor="endDate">Bis</Label>
						<Input
							id="endDate"
							name="endDate"
							type="date"
							min={startDate || today}
							value={endDate}
							onChange={(e) => setEndDate(e.target.value)}
							required
						/>
						{offer.maxDays && (
							<p className="text-xs text-muted-foreground">Höchstens {offer.maxDays} Tage.</p>
						)}
					</div>
				)}
			</div>
			{offer.type === "tausch" && (
				<div className="grid gap-1">
					<Label htmlFor="customerItem">Was bietest du zum Tausch?</Label>
					<Input
						id="customerItem"
						name="customerItem"
						value={customerItem}
						onChange={(e) => setCustomerItem(e.target.value)}
						required
					/>
				</div>
			)}
			<div className="grid gap-1">
				<Label htmlFor="message">Nachricht an den Anbieter (optional, nicht Teil des Vertrags)</Label>
				<textarea
					id="message"
					name="message"
					rows={2}
					defaultValue={values.message}
					className="rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm"
				/>
			</div>

			<details className="rounded-md border p-3 text-sm" open>
				<summary className="cursor-pointer font-medium">Vertragstext ansehen</summary>
				<pre className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap font-sans text-sm leading-relaxed">
					{terms}
				</pre>
				<p className="mt-2 text-xs text-muted-foreground">
					Anschriften und E-Mail-Adressen beider Parteien werden beim Vertragsschluss ergänzt.
				</p>
			</details>

			<label className="flex items-start gap-2 text-sm">
				<input type="checkbox" name="adult" className="mt-0.5 h-4 w-4" />
				<span>Ich bin volljährig und handle als Privatperson.</span>
			</label>
			<label className="flex items-start gap-2 text-sm">
				<input type="checkbox" name="accept" className="mt-0.5 h-4 w-4" />
				<span>
					Ich möchte diesen {t.contract} mit dem obigen Inhalt schließen. Nimmt der {t.provider} meine Anfrage
					innerhalb von {REQUEST_DAYS} Tagen an, ist der Vertrag geschlossen. Bis dahin kann ich die Anfrage
					zurückziehen.
				</span>
			</label>
			{state?.error && (
				<p role="alert" className="text-sm text-destructive">
					{state.error}
				</p>
			)}
			<Button type="submit" disabled={pending} className="w-full">
				Vertrag verbindlich anfragen
			</Button>
			<p className="text-xs text-muted-foreground">Für dich ist die Anfrage kostenlos.</p>
		</form>
	);
}
