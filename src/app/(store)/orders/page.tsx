import { OrderList } from "@/ui/order-list";
import { YnsLink } from "@/ui/yns-link";

export default function OrderPage() {
	return (
		<div className="py-10">
			<h1 className="text-2xl font-bold mb-5">Your Orders</h1>
			<p className="mb-5 text-sm">
				<YnsLink href="/admin/auszahlungen" className="underline">
					Offene Verkäufer-Auszahlungen
				</YnsLink>
			</p>
			<OrderList />
		</div>
	);
}
