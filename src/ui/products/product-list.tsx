import { getLocale } from "@/i18n/server";
import { isRetiredSellProduct } from "@/lib/marketplace-shared";
import { formatMoney } from "@/lib/utils";
import { JsonLd, mappedProductsToJsonLd } from "@/ui/json-ld";
import { YnsLink } from "@/ui/yns-link";
import type * as Commerce from "commerce-kit";
import Image from "next/image";

// commerce-kit strips unknown metadata (e.g. total_months), so derive it from the variant ("2 Monate")
const monthsOf = (product: Commerce.MappedProduct) => {
	const match = /^(\d+)\s*Monat/i.exec(product.metadata.variant ?? "");
	return match ? Number(match[1]) : 0;
};

export const ProductList = async ({ products: allProducts }: { products: Commerce.MappedProduct[] }) => {
	const locale = await getLocale();
	const products = allProducts.filter((product) => !isRetiredSellProduct(product));

	return (
		<>
			<ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{products.map((product, idx) => {
					return (
						<li key={product.id} className="group">
							<YnsLink href={`/product/${product.metadata.slug}`}>
								<article className="overflow-hidden bg-white dark:bg-background">
									{product.images[0] && (
										<div className="rounded-lg aspect-square w-full overflow-hidden bg-neutral-100 dark:bg-neutral-800">
											<Image
												className="group-hover:rotate hover-perspective w-full bg-neutral-100 dark:bg-neutral-800 object-cover object-center transition-opacity group-hover:opacity-75"
												src={product.images[0]}
												width={768}
												height={768}
												loading={idx < 3 ? "eager" : "lazy"}
												priority={idx < 3}
												sizes="(max-width: 1024x) 100vw, (max-width: 1280px) 50vw, 700px"
												alt=""
											/>
										</div>
									)}
									<div className="p-2">
										<h2 className="text-xl font-medium text-neutral-700 dark:text-neutral-300">
											{product.name}
										</h2>
										<footer className="text-base font-normal text-neutral-900 dark:text-neutral-100">
											{product.default_price.unit_amount && (
												<p>
													{formatMoney({
														amount: product.default_price.unit_amount,
														currency: product.default_price.currency,
														locale,
													})}
												</p>
											)}
											{product.default_price.unit_amount && monthsOf(product) > 0 && (
												<p className="text-sm text-neutral-600 dark:text-neutral-400">
													oder {monthsOf(product)} ×{" "}
													{formatMoney({
														amount: Math.round(product.default_price.unit_amount / monthsOf(product)),
														currency: product.default_price.currency,
														locale,
													})}{" "}
													monatlich
												</p>
											)}
										</footer>
									</div>
								</article>
							</YnsLink>
						</li>
					);
				})}
			</ul>
			<JsonLd jsonLd={mappedProductsToJsonLd(products)} />
		</>
	);
};
