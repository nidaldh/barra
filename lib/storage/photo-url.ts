/**
 * Returns the full public URL for a listing-photos storage path.
 * This module is safe to import in both server and client components.
 */
export function getPhotoUrl(storagePath: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  return `${base}/storage/v1/object/public/listing-photos/${storagePath}`;
}
