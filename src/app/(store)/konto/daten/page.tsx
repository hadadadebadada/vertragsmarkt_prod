import { requireUser } from "@/lib/current-user";
import { OFFER_TYPES, getOwnOffer } from "@/lib/offers";
import { ProfileForm } from "@/ui/profile-form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Persönliche Daten · Vertragsmarkt" };

export default async function ProfilePage(props: {
	searchParams: Promise<{ angebot?: string; next?: string; gespeichert?: string }>;
}) {
	const { angebot, next, gespeichert } = await props.searchParams;
	const user = await requireUser("/konto/daten");
	const offer = angebot ? await getOwnOffer(user.id, angebot) : null;
	const taxRequired = !!offer && OFFER_TYPES[offer.type].taxReport;

	return (
		<section>
			<h1 className="text-2xl font-bold">Persönliche Daten</h1>
			<p className="mt-2 max-w-xl text-sm text-muted-foreground">
				Name und Anschrift stehen in jedem Vertrag, den du über Vertragsmarkt schließt, und sind für deinen
				Vertragspartner erst nach Vertragsschluss sichtbar.
			</p>
			{offer && (
				<p className="mt-4 max-w-xl rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-100">
					Damit „{offer.title}“ online gehen kann, vervollständige bitte deine Angaben.
				</p>
			)}
			{gespeichert && (
				<p
					role="status"
					className="mt-4 max-w-xl rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-900 dark:border-green-900 dark:bg-green-950 dark:text-green-100"
				>
					Gespeichert.
				</p>
			)}
			<div className="mt-6">
				<ProfileForm
					offerId={offer?.id}
					next={next?.startsWith("/angebote/") ? next : undefined}
					taxRequired={taxRequired}
					initial={{
						name: user.name,
						street: user.street ?? "",
						postalCode: user.postalCode ?? "",
						addressCity: user.addressCity ?? "",
						birthDate: user.birthDate ?? "",
						taxId: user.taxId ?? "",
					}}
				/>
			</div>
		</section>
	);
}
