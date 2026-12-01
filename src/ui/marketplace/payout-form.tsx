"use client";

import { type PayoutFormState, savePayoutAction } from "@/actions/contract-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useActionState, useState } from "react";

export type PayoutFormValues = {
	method?: "iban" | "paypal";
	holder?: string;
	iban?: string;
	paypalEmail?: string;
};

const FieldError = ({ errors }: { errors?: string[] }) =>
	errors?.length ? <p className="text-sm text-destructive">{errors[0]}</p> : null;

export function PayoutForm({
	initial = {},
	contractId,
}: { initial?: PayoutFormValues; contractId?: string }) {
	const [state, action, pending] = useActionState<PayoutFormState, FormData>(savePayoutAction, undefined);
	const values: PayoutFormValues = { ...initial, ...state?.values };
	const errors = state?.fieldErrors ?? {};
	const [method, setMethod] = useState<"iban" | "paypal">(
		(state?.values?.method as "iban" | "paypal" | undefined) ?? initial.method ?? "iban",
	);

	return (
		<form action={action} className="mt-6 grid max-w-xl gap-5" noValidate>
			{contractId && <input type="hidden" name="vertrag" value={contractId} />}

			<fieldset className="grid gap-2">
				<legend className="mb-1 text-sm font-medium">Wohin sollen wir dein Geld überweisen?</legend>
				{(
					[
						["iban", "Bankkonto (IBAN)"],
						["paypal", "PayPal"],
					] as const
				).map(([value, label]) => (
					<label key={value} className="flex cursor-pointer items-center gap-2 rounded-md border p-3 text-sm">
						<input
							type="radio"
							name="method"
							value={value}
							checked={method === value}
							onChange={() => setMethod(value)}
						/>
						{label}
					</label>
				))}
			</fieldset>

			{method === "iban" ? (
				<div className="grid gap-4">
					<div className="grid gap-2">
						<Label htmlFor="holder">Kontoinhaber</Label>
						<Input id="holder" name="holder" autoComplete="name" defaultValue={values.holder} />
						<FieldError errors={errors.holder} />
					</div>
					<div className="grid gap-2">
						<Label htmlFor="iban">IBAN</Label>
						<Input
							id="iban"
							name="iban"
							placeholder="DE00 0000 0000 0000 0000 00"
							autoComplete="off"
							defaultValue={values.iban}
						/>
						<FieldError errors={errors.iban} />
					</div>
				</div>
			) : (
				<div className="grid gap-2">
					<Label htmlFor="paypalEmail">E-Mail-Adresse deines PayPal-Kontos</Label>
					<Input
						id="paypalEmail"
						name="paypalEmail"
						type="email"
						autoComplete="email"
						defaultValue={values.paypalEmail}
					/>
					<FieldError errors={errors.paypalEmail} />
				</div>
			)}

			{state?.error && (
				<p role="alert" className="text-sm text-destructive">
					{state.error}
				</p>
			)}

			<div>
				<Button type="submit" disabled={pending}>
					{contractId ? "Speichern & Vertrag veröffentlichen" : "Speichern"}
				</Button>
			</div>
		</form>
	);
}
