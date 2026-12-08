"use client";

import { type FormState, saveProfileAction } from "@/actions/offer-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useActionState } from "react";

const FieldError = ({ errors }: { errors?: string[] }) =>
	errors?.length ? <p className="text-sm text-destructive">{errors[0]}</p> : null;

export function ProfileForm({
	initial,
	offerId,
	next,
	taxRequired,
}: {
	initial: Record<string, string>;
	offerId?: string;
	next?: string;
	taxRequired: boolean;
}) {
	const [state, action, pending] = useActionState<FormState, FormData>(saveProfileAction, undefined);
	const values = { ...initial, ...state?.values };
	const errors = state?.fieldErrors ?? {};
	const field = (name: string, label: string, props: React.ComponentProps<typeof Input> = {}) => (
		<div className="grid gap-2">
			<Label htmlFor={name}>{label}</Label>
			<Input id={name} name={name} defaultValue={values[name]} {...props} />
			<FieldError errors={errors[name]} />
		</div>
	);

	return (
		<form action={action} className="grid max-w-xl gap-4">
			{offerId && <input type="hidden" name="angebot" value={offerId} />}
			{next && <input type="hidden" name="next" value={next} />}
			{field("name", "Vor- und Nachname", { autoComplete: "name" })}
			{field("street", "Straße und Hausnummer", { autoComplete: "street-address" })}
			<div className="grid gap-4 sm:grid-cols-[8rem,1fr]">
				{field("postalCode", "PLZ", { autoComplete: "postal-code", inputMode: "numeric" })}
				{field("addressCity", "Ort", { autoComplete: "address-level2" })}
			</div>
			<fieldset className="grid gap-4 rounded-lg border p-4">
				<legend className="px-1 text-sm font-medium">
					Für Verkäufe und Dienstleistungen {taxRequired ? "(erforderlich)" : "(optional)"}
				</legend>
				<p className="text-sm text-muted-foreground">
					Das Plattformen-Steuertransparenzgesetz (PStTG) verpflichtet uns, von Anbietern von Verkäufen und
					persönlichen Dienstleistungen diese Angaben zu erheben und einmal im Jahr mit den erzielten
					Entgelten an das Bundeszentralamt für Steuern zu melden.
				</p>
				{field("birthDate", "Geburtsdatum", { type: "date" })}
				{field("taxId", "Steuerliche Identifikationsnummer (11 Ziffern)", { inputMode: "numeric" })}
			</fieldset>
			{state?.error && (
				<p role="alert" className="text-sm text-destructive">
					{state.error}
				</p>
			)}
			<Button type="submit" disabled={pending} className="justify-self-start">
				Speichern
			</Button>
		</form>
	);
}
