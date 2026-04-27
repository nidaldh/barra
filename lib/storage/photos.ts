import { createAdmin } from "@/lib/supabase/server";

const BUCKET = "listing-photos";

/**
 * Uploads a photo to Supabase Storage under {ownerId}/{listingId}/{filename}.
 * Returns the storage_path string.
 */
export async function uploadPhoto(
  ownerId: string,
  listingId: string,
  file: File,
): Promise<string> {
  const admin = createAdmin();
  // Use timestamp + original name to avoid collisions
  const ext = file.name.split(".").pop() ?? "jpg";
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const path = `${ownerId}/${listingId}/${filename}`;

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const { error } = await admin.storage.from(BUCKET).upload(path, buffer, {
    contentType: file.type,
    upsert: false,
  });

  if (error) throw new Error(error.message);

  return path;
}

/**
 * Returns the full public URL for a storage path.
 */
export function getPhotoUrl(storagePath: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  return `${base}/storage/v1/object/public/${BUCKET}/${storagePath}`;
}
