import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { createRouter, authedQuery } from "./middleware";
import { deleteImage, saveImage } from "./lib/file-storage";
import { getDb } from "./queries/connection";
import { listingPhotos } from "@db/schema";

const imageTypes = ["image/jpeg", "image/png", "image/webp"] as const;

export const storageRouter = createRouter({
  upload: authedQuery
    .input(
      z.object({
        name: z.string().min(1).max(160),
        contentBase64: z.string().max(14_000_000),
        contentType: z.enum(imageTypes),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const bytes = Uint8Array.from(Buffer.from(input.contentBase64, "base64"));
      if (bytes.byteLength > 8 * 1024 * 1024) {
        throw new TRPCError({ code: "PAYLOAD_TOO_LARGE", message: "Images must be under 8 MB." });
      }
      if (bytes.byteLength < 12) throw new TRPCError({ code: "BAD_REQUEST", message: "The image file is empty or invalid." });
      let saved;
      try {
        saved = await saveImage(ctx.user.id, bytes, input.contentType);
      } catch (error) {
        throw new TRPCError({ code: "BAD_REQUEST", message: error instanceof Error ? error.message : "Invalid image." });
      }
      await getDb().insert(listingPhotos).values({
        key: saved.key,
        ownerId: ctx.user.id,
        fileName: saved.fileName,
        size: saved.size,
      });
      return { key: saved.key, size: saved.size };
    }),

  remove: authedQuery
    .input(z.object({ key: z.string().min(1).max(512) }))
    .mutation(async ({ ctx, input }) => {
      const [photo] = await getDb()
        .select()
        .from(listingPhotos)
        .where(and(eq(listingPhotos.key, input.key), eq(listingPhotos.ownerId, ctx.user.id)))
        .limit(1);
      if (!photo || photo.listingId) throw new TRPCError({ code: "FORBIDDEN" });
      await getDb().delete(listingPhotos).where(eq(listingPhotos.id, photo.id));
      return { ok: await deleteImage(input.key) };
    }),
});
