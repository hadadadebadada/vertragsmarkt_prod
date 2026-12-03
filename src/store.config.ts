import type { StaticImageData } from "next/image";
// import AccessoriesImage from "@/images/accessories.jpg";
// import ApparelImage from "@/images/apparel.jpg";

export const config = {
	// "Gebrauchten Mobilvertrag Kaufen" (/category/kaufen) is disabled, the Marktplatz replaces it
	categories: [] as { name: string; slug: string; image: StaticImageData }[],

	social: {
		x: "https://x.com/yourstore",
		facebook: "https://facebook.com/yourstore",
		instagram: "https://www.instagram.com/botschmiede/",
	},

	contact: {
		email: "info@vertragsmarkt.de",
		phone: "+49 177 2266449",
		address: "Gustav-Adolf-Straße 7 - 01219 Dresden",
	},
};

export type StoreConfig = typeof config;
export default config;
