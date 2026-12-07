import { getSession } from "@/lib/auth";
import { getCurrentUser, safeNext } from "@/lib/current-user";
import { googleCredentials } from "@/lib/google-auth";
import { AuthShell, LoginForm } from "@/ui/login-form";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Anmelden · Vertragsmarkt" };

const ERRORS: Record<string, string> = {
	google: "Die Anmeldung mit Google hat nicht geklappt. Bitte versuche es erneut.",
	exists: "Für diese E-Mail-Adresse gibt es bereits ein Konto. Bitte melde dich mit deinem Passwort an.",
};

export default async function LoginPage(props: { searchParams: Promise<{ next?: string; error?: string }> }) {
	const { next, error } = await props.searchParams;
	if ((await getSession())?.user.role === "admin") {
		redirect("/admin");
	}
	if (await getCurrentUser()) {
		redirect(safeNext(next));
	}
	return (
		<AuthShell>
			<LoginForm
				next={next ? safeNext(next) : undefined}
				google={!!googleCredentials()}
				error={error ? ERRORS[error] : undefined}
			/>
		</AuthShell>
	);
}
