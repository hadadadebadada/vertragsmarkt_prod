import "server-only";
import { DeleteObjectsCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import sharp from "sharp";

/**
 * Image storage on Scaleway Object Storage (S3 compatible). The bucket stays private: images are
 * served through /api/bilder, so nothing depends on the bucket's public access settings.
 */

const BUCKET = process.env.S3_BUCKET || "vertragsmarkt";

const globalForS3 = globalThis as unknown as { s3?: S3Client };

function getS3() {
	if (!process.env.ACCESS_KEY_ID || !process.env.SECRET_ACCESS_KEY) {
		throw new Error("ACCESS_KEY_ID and SECRET_ACCESS_KEY must be defined for image uploads");
	}
	globalForS3.s3 ??= new S3Client({
		region: process.env.S3_REGION || "nl-ams",
		endpoint: process.env.S3_ENDPOINT || "https://s3.nl-ams.scw.cloud",
		credentials: { accessKeyId: process.env.ACCESS_KEY_ID, secretAccessKey: process.env.SECRET_ACCESS_KEY },
	});
	return globalForS3.s3;
}

const IMAGE_KEY = /^uploads\/([0-9a-f-]{36})\/[0-9a-f-]{36}\.webp$/;

/** Only keys this module created are ever read or deleted, never arbitrary paths. */
export const isImageKey = (key: unknown): key is string => typeof key === "string" && IMAGE_KEY.test(key);

export const imageOwner = (key: string) => IMAGE_KEY.exec(key)?.[1];

export class ImageError extends Error {}

/** Largest upload we accept; the browser shrinks photos long before this. */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

/**
 * Validates that the bytes really are an image, applies the EXIF rotation, scales it down and
 * re-encodes it as WebP. Re-encoding drops all metadata, so no GPS position leaves a seller's phone.
 */
export async function saveImage(userId: string, input: Buffer) {
	if (input.length === 0 || input.length > MAX_UPLOAD_BYTES) {
		throw new ImageError("Das Bild ist zu groß (maximal 4 MB).");
	}
	let output: Buffer;
	try {
		const image = sharp(input, { failOn: "error" });
		const { format } = await image.metadata();
		if (format !== "jpeg" && format !== "png" && format !== "webp") {
			throw new ImageError("Bitte lade ein Bild als JPG, PNG oder WebP hoch.");
		}
		output = await image
			.rotate()
			.resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
			.webp({ quality: 82 })
			.toBuffer();
	} catch (error) {
		if (error instanceof ImageError) throw error;
		throw new ImageError("Dieses Bild konnte nicht verarbeitet werden.");
	}

	const key = `uploads/${userId}/${crypto.randomUUID()}.webp`;
	await getS3().send(
		new PutObjectCommand({
			Bucket: BUCKET,
			Key: key,
			Body: output,
			ContentType: "image/webp",
			CacheControl: "public, max-age=31536000, immutable",
		}),
	);
	return key;
}

export async function readImage(key: string) {
	const object = await getS3().send(new GetObjectCommand({ Bucket: BUCKET, Key: key }));
	return object.Body ? { body: object.Body.transformToWebStream(), length: object.ContentLength } : null;
}

/** Best effort: a leftover file in the bucket is harmless, a failed save for the user is not. */
export async function deleteImages(keys: string[]) {
	const valid = keys.filter(isImageKey);
	if (valid.length === 0) return;
	try {
		await getS3().send(
			new DeleteObjectsCommand({
				Bucket: BUCKET,
				Delete: { Objects: valid.map((Key) => ({ Key })), Quiet: true },
			}),
		);
	} catch (error) {
		console.error("Deleting images failed:", error);
	}
}
