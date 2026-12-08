import "server-only";
import { agreements, getDb, offers, users } from "@/db";
import { and, eq, gte, inArray, lt } from "drizzle-orm";
import { OFFER_TYPES, type OfferType } from "./offers-shared";

const REPORTED = (Object.keys(OFFER_TYPES) as OfferType[]).filter((t) => OFFER_TYPES[t].taxReport);

/**
 * Data for the annual report to the Bundeszentralamt für Steuern (PStTG), per provider: contracts
 * concluded in the year, their consideration and the fees Vertragsmarkt charged, each per quarter.
 */
export async function platformTaxReport(year: number) {
	const rows = await getDb()
		.select({ agreement: agreements, type: offers.type, provider: users })
		.from(agreements)
		.innerJoin(offers, eq(offers.id, agreements.offerId))
		.innerJoin(users, eq(users.id, agreements.providerId))
		.where(
			and(
				eq(agreements.status, "concluded"),
				inArray(offers.type, REPORTED),
				gte(agreements.concludedAt, new Date(Date.UTC(year, 0, 1))),
				lt(agreements.concludedAt, new Date(Date.UTC(year + 1, 0, 1))),
			),
		);

	const byProvider = new Map<
		string,
		{ provider: (typeof rows)[number]["provider"]; q: { count: number; value: number; fees: number }[] }
	>();
	for (const { agreement, provider } of rows) {
		const entry = byProvider.get(provider.id) ?? {
			provider,
			q: Array.from({ length: 4 }, () => ({ count: 0, value: 0, fees: 0 })),
		};
		const quarter = entry.q[Math.floor((agreement.concludedAt?.getUTCMonth() ?? 0) / 3)];
		if (quarter) {
			quarter.count += 1;
			quarter.value += agreement.value;
			quarter.fees += agreement.fee;
		}
		byProvider.set(provider.id, entry);
	}
	return [...byProvider.values()];
}
