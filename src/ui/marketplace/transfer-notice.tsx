/** Shown wherever a seller is about to list a contract: not every contract may be passed on. */
export function TransferNotice({ className = "" }: { className?: string }) {
	return (
		<div
			role="note"
			className={`rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950 p-4 text-sm leading-relaxed text-amber-950 dark:text-amber-100 ${className}`}
		>
			<p className="font-semibold">Wichtig: Vorher klären, ob dein Vertrag übertragbar ist</p>
			<p className="mt-1">
				Bei manchen Verträgen ist eine Übernahme durch eine andere Person ausgeschlossen oder braucht die
				Zustimmung des Anbieters. Prüfe deshalb <strong>vor dem Einstellen</strong> deine Vertragsbedingungen
				oder frage bei deinem Anbieter nach, ob er die Übertragung auf eine andere Person erlaubt und ob dafür
				Gebühren oder Fristen anfallen. Stelle nur Verträge ein, die du auch tatsächlich übertragen kannst.
			</p>
		</div>
	);
}
