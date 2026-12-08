"use client";

import { Button } from "@/components/ui/button";

export const PrintButton = () => (
	<Button type="button" variant="outline" size="sm" onClick={() => window.print()} className="print:hidden">
		Drucken / als PDF speichern
	</Button>
);
