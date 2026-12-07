"use client";

import { Button } from "@/components/ui/button";
import { MAX_IMAGES } from "@/lib/marketplace-shared";
import { ImagePlusIcon, Loader2Icon, XIcon } from "lucide-react";
import { useRef, useState } from "react";

const MAX_SIDE = 1600;

/** Scales a photo down in the browser first: phone photos are often 5-10 MB, the server accepts 4 MB. */
async function shrink(file: File): Promise<Blob> {
	try {
		const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
		const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
		const canvas = document.createElement("canvas");
		canvas.width = Math.round(bitmap.width * scale);
		canvas.height = Math.round(bitmap.height * scale);
		canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
		bitmap.close();
		const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
		if (blob) return blob;
	} catch {
		// Unsupported format in this browser: send the original and let the server decide
	}
	return file;
}

async function upload(file: File): Promise<string> {
	const body = new FormData();
	body.append("file", await shrink(file), "bild.jpg");
	const response = await fetch("/api/bilder", { method: "POST", body });
	const result = (await response.json().catch(() => null)) as { key?: string; error?: string } | null;
	if (!response.ok || !result?.key) {
		throw new Error(result?.error ?? "Der Upload ist fehlgeschlagen. Bitte versuche es erneut.");
	}
	return result.key;
}

/** Uploads images right after they are picked; the form only submits the keys of the stored files. */
export function ImageUploader({
	initial,
	onBusyChange,
}: {
	initial: string[];
	onBusyChange?: (busy: boolean) => void;
}) {
	const [keys, setKeys] = useState<string[]>(initial);
	const [uploading, setUploading] = useState(0);
	const [error, setError] = useState<string>();
	const input = useRef<HTMLInputElement>(null);

	const setBusy = (delta: number) =>
		setUploading((current) => {
			const next = current + delta;
			onBusyChange?.(next > 0);
			return next;
		});

	async function onPick(files: FileList | null) {
		if (!files) return;
		setError(undefined);
		const room = MAX_IMAGES - keys.length;
		const picked = [...files].slice(0, room);
		if (files.length > room) setError(`Du kannst höchstens ${MAX_IMAGES} Bilder hochladen.`);
		setBusy(picked.length);
		for (const file of picked) {
			try {
				const key = await upload(file);
				setKeys((current) => [...current, key]);
			} catch (e) {
				setError(e instanceof Error ? e.message : "Der Upload ist fehlgeschlagen.");
			} finally {
				setBusy(-1);
			}
		}
		if (input.current) input.current.value = "";
	}

	return (
		<div className="grid gap-3">
			{keys.map((key) => (
				<input key={key} type="hidden" name="images" value={key} />
			))}

			{(keys.length > 0 || uploading > 0) && (
				<ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
					{keys.map((key, index) => (
						<li
							key={key}
							className="relative overflow-hidden rounded-lg border bg-neutral-50 dark:bg-neutral-900"
						>
							<img src={`/api/bilder/${key}`} alt="" className="aspect-[4/3] w-full object-cover" />
							<button
								type="button"
								aria-label="Bild entfernen"
								onClick={() => setKeys((current) => current.filter((k) => k !== key))}
								className="absolute right-1 top-1 rounded-full bg-white/90 dark:bg-background/90 p-1 shadow hover:bg-white dark:hover:bg-neutral-800"
							>
								<XIcon className="h-4 w-4" aria-hidden />
							</button>
							{index === 0 ? (
								<span className="absolute bottom-1 left-1 rounded bg-neutral-900/80 px-2 py-0.5 text-xs text-white">
									Titelbild
								</span>
							) : (
								<button
									type="button"
									onClick={() => setKeys((current) => [key, ...current.filter((k) => k !== key)])}
									className="absolute bottom-1 left-1 rounded bg-white/90 dark:bg-background/90 px-2 py-0.5 text-xs shadow hover:bg-white dark:hover:bg-neutral-800"
								>
									Als Titelbild
								</button>
							)}
						</li>
					))}
					{Array.from({ length: uploading }, (_, i) => (
						<li
							key={`pending-${i}`}
							className="flex aspect-[4/3] items-center justify-center rounded-lg border bg-neutral-50 dark:bg-neutral-900"
						>
							<Loader2Icon
								className="h-5 w-5 animate-spin text-neutral-500 dark:text-neutral-400"
								aria-label="Wird hochgeladen"
							/>
						</li>
					))}
				</ul>
			)}

			<div className="flex flex-wrap items-center gap-3">
				<input
					ref={input}
					type="file"
					accept="image/jpeg,image/png,image/webp"
					multiple
					className="sr-only"
					id="image-input"
					onChange={(e) => onPick(e.target.files)}
				/>
				<Button
					type="button"
					variant="outline"
					disabled={keys.length >= MAX_IMAGES || uploading > 0}
					onClick={() => input.current?.click()}
				>
					<ImagePlusIcon className="mr-2 h-4 w-4" aria-hidden />
					Bilder hinzufügen
				</Button>
				<span className="text-sm text-neutral-600 dark:text-neutral-400">
					{keys.length} / {MAX_IMAGES} · JPG, PNG oder WebP
				</span>
			</div>
			{error && (
				<p role="alert" className="text-sm text-destructive">
					{error}
				</p>
			)}
		</div>
	);
}
