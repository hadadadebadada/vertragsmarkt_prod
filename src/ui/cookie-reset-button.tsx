"use client";

import { useState } from "react";

/** Clears the cookie consent and other stored choices, so the banner asks again. */
export function CookieResetButton() {
	const [done, setDone] = useState(false);
	return (
		<button
			type="button"
			onClick={() => {
				localStorage.clear();
				setDone(true);
			}}
			className="mt-4 rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
		>
			{done ? "Gespeicherte Einstellungen gelöscht" : "Cookie-Einstellungen zurücksetzen"}
		</button>
	);
}
