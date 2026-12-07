"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";

export const ThemeToggle = () => {
	const { resolvedTheme, setTheme } = useTheme();

	return (
		<button
			type="button"
			onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
			className="hover:text-neutral-500"
			aria-label="Dunkelmodus umschalten"
			title="Dunkelmodus umschalten"
		>
			<MoonIcon className="dark:hidden" />
			<SunIcon className="hidden dark:block" />
		</button>
	);
};
