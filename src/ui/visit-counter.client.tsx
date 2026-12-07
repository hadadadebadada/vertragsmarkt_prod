"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export const VisitCounter = () => {
	const pathname = usePathname();
	useEffect(() => {
		navigator.sendBeacon("/api/visit", pathname);
	}, [pathname]);
	return null;
};
