import { RESET_COOKIE, userForResetToken } from "@/lib/password-reset";
import { AuthShell } from "@/ui/login-form";
import { NewPasswordForm } from "@/ui/password-forms";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";

export const metadata: Metadata = { title: "Neues Passwort · Vertragsmarkt" };

export default async function NewPasswordPage() {
	const user = await userForResetToken((await cookies()).get(RESET_COOKIE)?.value);
	return (
		<AuthShell>
			{user ? (
				<NewPasswordForm />
			) : (
				<p className="text-center text-sm">
					Der Link ist ungültig oder abgelaufen.{" "}
					<Link href="/passwort-vergessen" className="underline underline-offset-4">
						Neuen Link anfordern
					</Link>
				</p>
			)}
		</AuthShell>
	);
}
