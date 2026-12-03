import { isImageKey, readImage } from "@/lib/storage";

export const runtime = "nodejs";

/** Serves an uploaded image from the private bucket. Keys are random UUIDs and never change. */
export async function GET(_request: Request, context: { params: Promise<{ key: string[] }> }) {
	const key = (await context.params).key.join("/");
	if (!isImageKey(key)) return new Response("Not found", { status: 404 });

	const image = await readImage(key).catch(() => null);
	if (!image) return new Response("Not found", { status: 404 });

	return new Response(image.body, {
		headers: {
			"Content-Type": "image/webp",
			"Cache-Control": "public, max-age=31536000, immutable",
			...(image.length ? { "Content-Length": String(image.length) } : {}),
		},
	});
}
