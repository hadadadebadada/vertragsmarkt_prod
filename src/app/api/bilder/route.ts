import { getSession } from "@/lib/auth";
import { imageUrl } from "@/lib/marketplace-shared";
import { ImageError, MAX_UPLOAD_BYTES, saveImage } from "@/lib/storage";

export const runtime = "nodejs";

/** Uploads one image for the signed-in user and returns its key. */
export async function POST(request: Request) {
	const session = await getSession();
	if (session?.user.role !== "user") {
		return Response.json({ error: "Bitte melde dich an." }, { status: 401 });
	}

	const length = Number(request.headers.get("content-length") ?? 0);
	if (length > MAX_UPLOAD_BYTES + 64 * 1024) {
		return Response.json({ error: "Das Bild ist zu groß (maximal 4 MB)." }, { status: 413 });
	}

	const file = (await request.formData().catch(() => null))?.get("file");
	if (!(file instanceof File)) {
		return Response.json({ error: "Keine Datei erhalten." }, { status: 400 });
	}

	try {
		const key = await saveImage(session.user.id, Buffer.from(await file.arrayBuffer()));
		return Response.json({ key, url: imageUrl(key) });
	} catch (error) {
		if (error instanceof ImageError) {
			return Response.json({ error: error.message }, { status: 400 });
		}
		console.error("Image upload failed:", error);
		return Response.json(
			{ error: "Der Upload ist fehlgeschlagen. Bitte versuche es erneut." },
			{ status: 500 },
		);
	}
}
