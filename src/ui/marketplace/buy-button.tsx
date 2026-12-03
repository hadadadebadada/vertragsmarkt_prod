"use client";

import { buyContractAction } from "@/actions/contract-actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Loader2Icon } from "lucide-react";
import { useActionState } from "react";

export function BuyButton({
	contractId,
	label,
	className,
}: { contractId: string; label: string; className?: string }) {
	const [state, action, pending] = useActionState(buyContractAction, undefined);
	return (
		<form action={action} className="grid gap-2">
			<input type="hidden" name="contractId" value={contractId} />
			<Button
				size="lg"
				type="submit"
				disabled={pending}
				className={cn("relative rounded-full text-lg", className)}
			>
				<span className={pending ? "opacity-0" : undefined}>{label}</span>
				{pending && <Loader2Icon className="absolute h-4 w-4 animate-spin" />}
			</Button>
			{state?.error && (
				<p role="alert" className="text-sm text-destructive">
					{state.error}
				</p>
			)}
		</form>
	);
}
