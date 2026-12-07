import { requireUser } from "@/lib/current-user";
import { hasPayoutDetails } from "@/lib/marketplace";
import { centsToInput, currentRemainingMonths, getOwnContract, lockedForSeller } from "@/lib/marketplace";
import { ContractForm } from "@/ui/marketplace/contract-form";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

export const metadata: Metadata = { title: "Vertrag bearbeiten · Vertragsmarkt" };

export default async function EditContractPage(props: {
	params: Promise<{ id: string }>;
	searchParams: Promise<{ fehler?: string }>;
}) {
	const [{ id }, { fehler }] = await Promise.all([props.params, props.searchParams]);
	const user = await requireUser(`/konto/vertraege/${id}`);
	const contract = await getOwnContract(user.id, id);
	if (!contract) notFound();
	if (lockedForSeller(contract)) redirect("/konto?fehler=gesperrt");

	return (
		<section>
			<h1 className="mb-6 text-2xl font-bold">Vertrag bearbeiten</h1>
			{fehler === "pflichtangaben" && (
				<p
					role="alert"
					className="mb-6 max-w-2xl rounded-md border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950 p-3 text-sm text-amber-950 dark:text-amber-100"
				>
					Zum Veröffentlichen fehlen noch die Rufnummer des Vertrags und deine Bestätigung zur Übertragung.
				</p>
			)}
			<ContractForm
				payoutsEnabled={hasPayoutDetails(user)}
				initial={{
					id: contract.id,
					category: contract.category,
					city: contract.city ?? "",
					images: contract.images.join(","),
					provider: contract.provider,
					tariff: contract.tariff,
					monthlyFee: centsToInput(contract.monthlyFee),
					remainingMonths: String(currentRemainingMonths(contract)),
					contractNumber: contract.contractNumber ?? "",
					showNumber: contract.showContractNumber ? "on" : "",
					commitment: contract.transferCommitmentAt ? "on" : "",
					dataVolume: contract.dataVolume ?? "",
					description: contract.description,
					price: centsToInput(contract.price),
				}}
			/>
		</section>
	);
}
