"use server";

import { getDb, users } from "@/db";
import { createSession } from "@/lib/auth";
import { notifyPasswordReset } from "@/lib/notifications";
import { hashPassword } from "@/lib/password";
import { RESET_COOKIE, createResetToken, userForResetToken } from "@/lib/password-reset";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

export type PasswordFormState = { error?: string; sent?: boolean } | undefined;

// At most one mail per address and minute (per server instance)
const lastSent = new Map<string, number>();

export async function requestPasswordResetAction(
	_state: PasswordFormState,
	formData: FormData,
): Promise<PasswordFormState> {
	const email = z.string().trim().toLowerCase().email().safeParse(formData.get("email"));
	if (!email.success) return { error: "Bitte gib eine gültige E-Mail-Adresse ein." };

	if (Date.now() - (lastSent.get(email.data) ?? 0) > 60_000) {
		lastSent.set(email.data, Date.now());
		const user = await getDb().query.users.findFirst({ where: eq(users.email, email.data) });
		if (user) notifyPasswordReset(user.email, await createResetToken(user));
	}
	// Same answer either way, so nobody can find out who has an account
	return { sent: true };
}

export async function resetPasswordAction(
	_state: PasswordFormState,
	formData: FormData,
): Promise<PasswordFormState> {
	const password = z.string().min(8).max(200).safeParse(formData.get("password"));
	if (!password.success) return { error: "Das Passwort muss mindestens 8 Zeichen lang sein." };
	if (password.data !== formData.get("passwordConfirm")) {
		return { error: "Die Passwörter stimmen nicht überein." };
	}

	const cookieStore = await cookies();
	const user = await userForResetToken(cookieStore.get(RESET_COOKIE)?.value);
	if (!user) return { error: "Der Link ist abgelaufen. Bitte fordere einen neuen an." };

	await getDb()
		.update(users)
		.set({ passwordHash: await hashPassword(password.data) })
		.where(eq(users.id, user.id));
	cookieStore.delete(RESET_COOKIE);
	await createSession({ id: user.id, email: user.email, role: "user" });
	redirect("/konto");
}
