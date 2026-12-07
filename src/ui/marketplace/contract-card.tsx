import type { Contract } from "@/db/schema";
import { categoryOf, currentRemainingMonths, formatEuro, imageUrl } from "@/lib/marketplace-shared";
import { YnsLink } from "@/ui/yns-link";

export const ContractCard = ({ contract }: { contract: Contract }) => {
	const category = categoryOf(contract.category);
	const cover = contract.images[0];
	return (
		<YnsLink
			href={`/marktplatz/${contract.id}`}
			className="group flex h-full flex-col overflow-hidden rounded-lg border transition-colors hover:border-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-900"
		>
			{cover && (
				<img
					src={imageUrl(cover)}
					alt=""
					loading="lazy"
					className="aspect-[4/3] w-full border-b object-cover"
				/>
			)}
			<div className="flex flex-1 flex-col p-4">
				<p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
					{category.label} · {contract.provider}
				</p>
				<h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">{contract.tariff}</h3>
				<dl className="mt-3 grid grid-cols-[auto,1fr] gap-x-3 gap-y-1 text-sm text-neutral-700 dark:text-neutral-300">
					<dt>{contract.category === "mobilfunk" ? "Grundgebühr" : "Kosten"}</dt>
					<dd className="tabular-nums">{formatEuro(contract.monthlyFee)} / Monat</dd>
					<dt>Restlaufzeit</dt>
					<dd>{currentRemainingMonths(contract)} Monate</dd>
					{contract.city && (
						<>
							<dt>Ort</dt>
							<dd>{contract.city}</dd>
						</>
					)}
					{contract.showContractNumber && contract.contractNumber && (
						<>
							<dt>{category.numberLabel}</dt>
							<dd className="tabular-nums">{contract.contractNumber}</dd>
						</>
					)}
					{contract.dataVolume && (
						<>
							<dt>Daten</dt>
							<dd>{contract.dataVolume}</dd>
						</>
					)}
				</dl>
				<p className="mt-auto pt-4 text-xl font-semibold tabular-nums">{formatEuro(contract.price)}</p>
			</div>
		</YnsLink>
	);
};

export const ContractGrid = ({ contracts }: { contracts: Contract[] }) => (
	<ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
		{contracts.map((c) => (
			<li key={c.id}>
				<ContractCard contract={c} />
			</li>
		))}
	</ul>
);
