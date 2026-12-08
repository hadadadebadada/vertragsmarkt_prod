import { getSession } from "@/lib/auth";
import { platformTaxReport } from "@/lib/platform-tax";
import type { NextRequest } from "next/server";

const cell = (v: string | number | null) => `"${String(v ?? "").replaceAll('"', '""')}"`;
const euro = (cents: number) => (cents / 100).toFixed(2).replace(".", ",");

/** CSV with the PStTG data of a year, for the report to the BZSt. Admin only. */
export async function GET(request: NextRequest) {
	if ((await getSession())?.user.role !== "admin") return new Response("Forbidden", { status: 403 });
	const year = Number(request.nextUrl.searchParams.get("jahr")) || new Date().getFullYear() - 1;
	const report = await platformTaxReport(year);
	const head = ["Name", "Straße", "PLZ", "Ort", "Land", "Geburtsdatum", "Steuer-ID", "E-Mail"];
	for (let q = 1; q <= 4; q++) head.push(`Q${q} Anzahl`, `Q${q} Entgelt EUR`, `Q${q} Gebühren EUR`);
	const lines = report.map(({ provider: p, q }) =>
		[
			p.name,
			p.street,
			p.postalCode,
			p.addressCity,
			"DE",
			p.birthDate,
			p.taxId,
			p.email,
			...q.flatMap((x) => [x.count, euro(x.value), euro(x.fees)]),
		]
			.map(cell)
			.join(";"),
	);
	return new Response(`﻿${[head.map(cell).join(";"), ...lines].join("\r\n")}`, {
		headers: {
			"Content-Type": "text/csv; charset=utf-8",
			"Content-Disposition": `attachment; filename="plattformsteuer-${year}.csv"`,
			"Cache-Control": "no-store",
		},
	});
}
