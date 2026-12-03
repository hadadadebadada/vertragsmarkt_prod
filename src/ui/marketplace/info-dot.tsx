"use client";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { InfoIcon } from "lucide-react";

/** Small ⓘ next to a label; opens an explanation on click or tap. */
export function InfoDot({ label, children }: { label: string; children: React.ReactNode }) {
	return (
		<Popover>
			<PopoverTrigger asChild>
				<button
					type="button"
					aria-label={label}
					className="ml-1 inline-flex align-middle text-blue-600 hover:text-blue-800 focus-visible:outline focus-visible:outline-2"
				>
					<InfoIcon className="h-4 w-4" aria-hidden />
				</button>
			</PopoverTrigger>
			<PopoverContent className="w-72 text-sm font-normal leading-snug text-neutral-700">
				{children}
			</PopoverContent>
		</Popover>
	);
}
