import { NextRequest, NextResponse } from "next/server";
import { getCurrentOwner } from "@/lib/auth/current-user";
import { uploadPhoto } from "@/lib/storage/photos";
import { createAdmin } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const owner = await getCurrentOwner();
  if (!owner) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const listingId = formData.get("listing_id") as string | null;

  if (!file || !listingId) {
    return NextResponse.json({ error: "Missing file or listing_id" }, { status: 400 });
  }

  // Verify ownership
  const admin = createAdmin();
  const { data: listing } = await admin
    .from("listings")
    .select("id")
    .eq("id", listingId)
    .eq("owner_id", owner.id)
    .maybeSingle();

  if (!listing) {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  }

  // Count existing photos
  const { count } = await admin
    .from("listing_photos")
    .select("id", { count: "exact", head: true })
    .eq("listing_id", listingId);

  if ((count ?? 0) >= 10) {
    return NextResponse.json({ error: "Maximum 10 photos allowed" }, { status: 400 });
  }

  const storagePath = await uploadPhoto(owner.id, listingId, file);

  const { data: photo, error } = await admin
    .from("listing_photos")
    .insert({
      listing_id: listingId,
      storage_path: storagePath,
      position: count ?? 0,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ photo });
}

export async function DELETE(req: NextRequest) {
  const owner = await getCurrentOwner();
  if (!owner) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { photoId } = await req.json();
  if (!photoId) {
    return NextResponse.json({ error: "Missing photoId" }, { status: 400 });
  }

  const admin = createAdmin();

  // Get the photo and verify ownership via listing
  const { data: photo } = await admin
    .from("listing_photos")
    .select("id, storage_path, listing_id")
    .eq("id", photoId)
    .maybeSingle();

  if (!photo) {
    return NextResponse.json({ error: "Photo not found" }, { status: 404 });
  }

  // Verify listing ownership
  const { data: listing } = await admin
    .from("listings")
    .select("id")
    .eq("id", photo.listing_id)
    .eq("owner_id", owner.id)
    .maybeSingle();

  if (!listing) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Delete from storage
  await admin.storage.from("listing-photos").remove([photo.storage_path]);

  // Delete from DB
  const { error } = await admin.from("listing_photos").delete().eq("id", photoId);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
