import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "./env";

const extensions = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as const;
type ImageType = keyof typeof extensions;

function validSignature(bytes: Uint8Array, type: ImageType) {
  if (type === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === "image/png") return bytes.length > 8 && bytes.subarray(0, 8).every((value, index) => value === [137, 80, 78, 71, 13, 10, 26, 10][index]);
  return bytes.length > 12 && Buffer.from(bytes.subarray(0, 4)).toString("ascii") === "RIFF" && Buffer.from(bytes.subarray(8, 12)).toString("ascii") === "WEBP";
}

export async function saveImage(userId: number, bytes: Uint8Array, contentType: ImageType) {
  if (!validSignature(bytes, contentType)) throw new Error("The file contents do not match the image type.");
  const key = `listings/${userId}/${crypto.randomUUID()}.${extensions[contentType]}`;
  const root = path.resolve(env.uploadDir);
  const destination = path.resolve(root, key);
  if (!destination.startsWith(`${root}${path.sep}`)) throw new Error("Invalid upload path.");
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, bytes, { flag: "wx" });
  return { key, fileName: path.basename(key), size: bytes.byteLength };
}

export async function deleteImage(key: string) {
  const root = path.resolve(env.uploadDir);
  const destination = path.resolve(root, key);
  if (!destination.startsWith(`${root}${path.sep}`)) return false;
  try {
    await unlink(destination);
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return true;
    throw error;
  }
}

export function publicImageUrl(key: string) {
  return `/uploads/${key.split("/").map(encodeURIComponent).join("/")}`;
}
