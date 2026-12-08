import { requireUser } from "@/lib/current-user";
import { centsToInput } from "@/lib/marketplace-shared";
import { getOwnOffer } from "@/lib/offers";
import { OfferForm } from "@/ui/offers/offer-form";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

export const metadata: Metadata = { title: "Angebot bearbeiten · Vertragsmarkt" };

export default async function EditOfferPage(props: { params: Promise<{ id: string }> }) {
	const { id } = await props.params;
	const user = await requireUser(`/konto/angebote/${id}`);
	const o = await getOwnOffer(user.id, id);
	if (!o) notFound();
	if (o.status === "blocked" || o.status === "closed") redirect("/konto/angebote?fehler=gesperrt");
	const str = (v: number | null) => (v === null ? undefined : String(v));
	return (
		<section>
			<h1 className="mb-6 text-2xl font-bold">Angebot bearbeiten</h1>
			<p className="mb-6 max-w-2xl text-sm text-muted-foreground">
				Änderungen gelten für neue Anfragen. Bereits gesendete Anfragen behalten den Vertragstext, den der
				Interessent gesehen hat.
			</p>
			<OfferForm
				initial={{
					id: o.id,
					type: o.type,
					title: o.title,
					description: o.description,
					city: o.city,
					handover: o.handover ?? undefined,
					priceUnit: o.priceUnit,
					price: o.price ? centsToInput(o.price) : undefined,
					paymentMethod: o.paymentMethod ?? undefined,
					deposit: o.deposit ? centsToInput(o.deposit) : undefined,
					minTermMonths: str(o.minTermMonths),
					noticeWeeks: str(o.noticeWeeks),
					maxDays: str(o.maxDays),
					condition: o.condition ?? undefined,
					knownDefects: o.knownDefects ?? undefined,
					exchangeWanted: o.exchangeWanted ?? undefined,
					deliveryDays: str(o.deliveryDays),
					rights: o.rights ?? undefined,
					images: o.images.join(","),
					private: o.privateDeclaredAt ? "on" : undefined,
				}}
			/>
		</section>
	);
}
