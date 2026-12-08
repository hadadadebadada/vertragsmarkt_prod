import type { Offer } from "@/db/schema";
import { imageUrl } from "@/lib/marketplace-shared";
import { OFFER_TYPES, priceText } from "@/lib/offers-shared";
import { YnsLink } from "@/ui/yns-link";

export const OfferCard = ({ offer }: { offer: Offer }) => (
	<YnsLink
		href={`/angebote/${offer.id}`}
		className="group flex h-full flex-col overflow-hidden rounded-lg border transition-colors hover:border-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-900"
	>
		{offer.images[0] && (
			<img
				src={imageUrl(offer.images[0])}
				alt=""
				loading="lazy"
				className="aspect-[4/3] w-full border-b object-cover"
			/>
		)}
		<div className="flex flex-1 flex-col p-4">
			<p className="text-sm font-medium text-muted-foreground">
				{OFFER_TYPES[offer.type].label} · {offer.city}
			</p>
			<h3 className="text-lg font-semibold">{offer.title}</h3>
			<p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{offer.description}</p>
			<p className="mt-auto pt-4 text-xl font-semibold tabular-nums">{priceText(offer)}</p>
			<p className="text-xs text-muted-foreground">Privatanbieter</p>
		</div>
	</YnsLink>
);
