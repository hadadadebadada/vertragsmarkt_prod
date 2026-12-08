"use client";

import { type ReportState, reportAction } from "@/actions/offer-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { REPORT_REASONS } from "@/lib/offers-shared";
import { useActionState } from "react";

/** Notice-and-action form for listings (Art. 16 DSA); works without an account. */
export function ReportForm({
	targetType,
	targetId,
	name,
	email,
}: {
	targetType: "angebot" | "vertrag";
	targetId: string;
	name?: string;
	email?: string;
}) {
	const [state, action, pending] = useActionState<ReportState, FormData>(reportAction, undefined);
	const errors = state?.fieldErrors ?? {};
	const values = state?.values ?? {};
	const first = Object.values(errors)[0]?.[0];

	return (
		<details className="text-sm">
			<summary className="cursor-pointer text-muted-foreground underline">Angebot melden</summary>
			{state?.sent ? (
				<p role="status" className="mt-2">
					Danke, deine Meldung ist eingegangen. Du erhältst eine Bestätigung per E-Mail.
				</p>
			) : (
				<form action={action} className="mt-3 grid gap-2">
					<input type="hidden" name="targetType" value={targetType} />
					<input type="hidden" name="targetId" value={targetId} />
					<select
						name="reason"
						defaultValue={values.reason ?? "rechtswidrig"}
						aria-label="Grund"
						className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
					>
						{Object.entries(REPORT_REASONS).map(([k, label]) => (
							<option key={k} value={k}>
								{label}
							</option>
						))}
					</select>
					<textarea
						name="explanation"
						rows={3}
						defaultValue={values.explanation}
						aria-label="Begründung"
						placeholder="Warum ist das Angebot rechtswidrig oder unzulässig?"
						className="rounded-md border border-input bg-transparent px-3 py-2"
					/>
					<Input name="reporterName" defaultValue={values.reporterName ?? name} placeholder="Dein Name" />
					<Input
						name="reporterEmail"
						type="email"
						defaultValue={values.reporterEmail ?? email}
						placeholder="Deine E-Mail-Adresse"
					/>
					<label className="flex items-start gap-2">
						<input type="checkbox" name="goodFaith" className="mt-0.5 h-4 w-4" />
						<span>
							Ich bin in gutem Glauben davon überzeugt, dass meine Angaben richtig und vollständig sind.
						</span>
					</label>
					{(first || state?.error) && (
						<p role="alert" className="text-destructive">
							{state?.error ?? first}
						</p>
					)}
					<Button type="submit" size="sm" variant="outline" disabled={pending}>
						Meldung senden
					</Button>
				</form>
			)}
		</details>
	);
}
