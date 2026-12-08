import { requireUser } from "@/lib/current-user";
import { isOfferType } from "@/lib/offers-shared";
import { OfferForm } from "@/ui/offers/offer-form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Vertrag erstellen · Vertragsmarkt" };

export default async function NewOfferPage(props: { searchParams: Promise<{ art?: string }> }) {
	const { art } = await props.searchParams;
	const user = await requireUser("/konto/angebote/neu");
	return (
		<section>
			<h1 className="mb-6 text-2xl font-bold">Vertrag erstellen</h1>
			<OfferForm
				initial={{ type: isOfferType(art) ? art : undefined, city: user.addressCity ?? undefined }}
			/>
		</section>
	);
}
