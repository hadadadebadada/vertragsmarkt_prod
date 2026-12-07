import { publicUrl } from "@/env.mjs";
import { getTranslations } from "@/i18n/server";
import ContractImage from "@/images/contract.png";
import StoreConfig from "@/store.config";
import { CategoryBox } from "@/ui/category-box";
import { ProductList } from "@/ui/products/product-list";
import { YnsLink } from "@/ui/yns-link";
import * as Commerce from "commerce-kit";
import Image from "next/image";
import type { Metadata } from "next/types";
export const metadata = {
	alternates: { canonical: publicUrl },
} satisfies Metadata;

export default async function Home() {
	const products = await Commerce.productBrowse({ first: 6 });
	const t = await getTranslations("/");

	return (
		<main>
			<section className="rounded bg-neutral-100 dark:bg-neutral-800 py-8 sm:py-12">
				<div className="mx-auto grid grid-cols-1 items-center justify-items-center gap-8 px-8 sm:px-16 md:grid-cols-2">
					<div className="max-w-md space-y-4">
						<h2 className="text-balance text-3xl font-bold tracking-tight md:text-4xl">{t("hero.title")}</h2>
						<p className="text-pretty text-neutral-600 dark:text-neutral-400">{t("hero.description")}</p>

						{/* Flex container for the two links */}
						<div className="flex items-center space-x-2">
							<YnsLink
								className="inline-flex h-10 items-center justify-center rounded-full 
										bg-neutral-900 dark:bg-neutral-100 px-6 font-medium text-neutral-50 dark:text-neutral-900 
										transition-colors hover:bg-neutral-900/90 dark:hover:bg-neutral-100/90 
										focus:outline-none focus:ring-1 focus:ring-neutral-950"
								//href={t("hero.link")}
								href="/marktplatz"
							>
								{t("hero.action")}
							</YnsLink>
							<YnsLink
								className="inline-flex h-10 items-center justify-center rounded-full 
										bg-neutral-50 dark:bg-background px-6 font-medium text-neutral-900 dark:text-neutral-100 
										border border-black dark:border-neutral-300 
										transition-colors hover:bg-neutral-50/90 dark:hover:bg-background/90 
										focus:outline-none focus:ring-1 focus:ring-neutral-950"
								href="/verkaufen"
							>
								Jetzt verkaufen
							</YnsLink>
						</div>
					</div>

					<Image
						alt="contract"
						loading="eager"
						priority={true}
						className="rounded dark:invert"
						height={250}
						width={250}
						src={ContractImage}
						style={{
							objectFit: "cover",
						}}
						sizes="(max-width: 640px) 70vw, 450px"
					/>
				</div>
			</section>

			<ProductList products={products} />

			{StoreConfig.categories.length > 0 && (
				<section className="w-full py-8">
					<div className="grid gap-8 lg:grid-cols-2">
						{StoreConfig.categories.map(({ slug, image: src }) => (
							<CategoryBox key={slug} categorySlug={slug} src={src} />
						))}
					</div>
				</section>
			)}
		</main>
	);
}
