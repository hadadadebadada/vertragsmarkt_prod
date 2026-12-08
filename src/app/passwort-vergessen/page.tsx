import { AuthShell } from "@/ui/login-form";
import { ForgotPasswordForm } from "@/ui/password-forms";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Passwort vergessen · Vertragsmarkt" };

export default function ForgotPasswordPage() {
	return (
		<AuthShell>
			<ForgotPasswordForm />
		</AuthShell>
	);
}
