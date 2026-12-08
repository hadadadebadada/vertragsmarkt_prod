"use client";

import {
	type PasswordFormState,
	requestPasswordResetAction,
	resetPasswordAction,
} from "@/actions/password-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useActionState } from "react";

const ErrorText = ({ children }: { children?: string }) =>
	children ? (
		<p role="alert" className="text-sm text-destructive">
			{children}
		</p>
	) : null;

export function ForgotPasswordForm() {
	const [state, action, pending] = useActionState<PasswordFormState, FormData>(
		requestPasswordResetAction,
		undefined,
	);

	return (
		<Card>
			<CardHeader>
				<CardTitle className="text-2xl">Passwort vergessen</CardTitle>
				<CardDescription>
					Wir schicken dir einen Link, mit dem du ein neues Passwort festlegst.
				</CardDescription>
			</CardHeader>
			<CardContent>
				{state?.sent ? (
					<p role="status" className="text-sm">
						Falls es ein Konto mit dieser Adresse gibt, ist die E-Mail unterwegs. Schau auch im Spam-Ordner
						nach.
					</p>
				) : (
					<form action={action} className="grid gap-4">
						<div className="grid gap-2">
							<Label htmlFor="email">E-Mail</Label>
							<Input id="email" name="email" type="email" autoComplete="email" required />
						</div>
						<ErrorText>{state?.error}</ErrorText>
						<Button type="submit" disabled={pending}>
							Link anfordern
						</Button>
					</form>
				)}
				<p className="mt-4 text-center text-sm">
					<Link href="/login" className="underline underline-offset-4">
						Zurück zur Anmeldung
					</Link>
				</p>
			</CardContent>
		</Card>
	);
}

export function NewPasswordForm() {
	const [state, action, pending] = useActionState<PasswordFormState, FormData>(
		resetPasswordAction,
		undefined,
	);

	return (
		<Card>
			<CardHeader>
				<CardTitle className="text-2xl">Neues Passwort</CardTitle>
			</CardHeader>
			<CardContent>
				<form action={action} className="grid gap-4">
					<div className="grid gap-2">
						<Label htmlFor="password">Neues Passwort</Label>
						<Input id="password" name="password" type="password" autoComplete="new-password" required />
					</div>
					<div className="grid gap-2">
						<Label htmlFor="passwordConfirm">Passwort wiederholen</Label>
						<Input
							id="passwordConfirm"
							name="passwordConfirm"
							type="password"
							autoComplete="new-password"
							required
						/>
					</div>
					<ErrorText>{state?.error}</ErrorText>
					<Button type="submit" disabled={pending}>
						Passwort speichern
					</Button>
				</form>
			</CardContent>
		</Card>
	);
}
