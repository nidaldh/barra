"use server";

import { revalidatePath } from "next/cache";
import { getCurrentOwner } from "@/lib/auth/current-user";
import { createAdmin } from "@/lib/supabase/server";

export async function createListing(formData: FormData): Promise<{ id: string }> {
  const owner = await getCurrentOwner();
  if (!owner) throw new Error("Unauthorized");

  const admin = createAdmin();

  const pinLat = parseFloat(formData.get("pin_lat") as string);
  const pinLng = parseFloat(formData.get("pin_lng") as string);

  if (isNaN(pinLat) || isNaN(pinLng)) {
    throw new Error("Pin location is required");
  }

  const name = formData.get("name") as string;
  const dailyPrice = parseFloat(formData.get("daily_price_jod") as string);

  if (!name) throw new Error("Name is required");
  if (isNaN(dailyPrice)) throw new Error("Daily price is required");

  const areaValueRaw = formData.get("area_value") as string;
  const maxPersonsRaw = formData.get("max_persons") as string;
  const boundaryRaw = formData.get("boundary_points") as string;

  const { data, error } = await admin
    .from("listings")
    .insert({
      owner_id: owner.id,
      name,
      description: (formData.get("description") as string) || null,
      rules: (formData.get("rules") as string) || null,
      daily_price_jod: dailyPrice,
      area_value: areaValueRaw ? parseFloat(areaValueRaw) : null,
      area_unit: (formData.get("area_unit") as "dunum" | "m2") || null,
      max_persons: maxPersonsRaw ? parseInt(maxPersonsRaw, 10) : null,
      amenities: formData.getAll("amenities") as string[],
      city: (formData.get("city") as string) || null,
      pin_lat: pinLat,
      pin_lng: pinLng,
      boundary_points: boundaryRaw ? JSON.parse(boundaryRaw) : null,
      status: (formData.get("status") as "draft" | "published") || "draft",
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/dashboard");
  return { id: data.id };
}

export async function updateListing(id: string, formData: FormData): Promise<void> {
  const owner = await getCurrentOwner();
  if (!owner) throw new Error("Unauthorized");

  const admin = createAdmin();

  // Verify ownership
  const { data: existing } = await admin
    .from("listings")
    .select("id")
    .eq("id", id)
    .eq("owner_id", owner.id)
    .maybeSingle();

  if (!existing) throw new Error("Listing not found or not owned by current user");

  const pinLatRaw = formData.get("pin_lat") as string;
  const pinLngRaw = formData.get("pin_lng") as string;
  const areaValueRaw = formData.get("area_value") as string;
  const maxPersonsRaw = formData.get("max_persons") as string;
  const boundaryRaw = formData.get("boundary_points") as string;
  const dailyPriceRaw = formData.get("daily_price_jod") as string;

  const updates: Record<string, unknown> = {
    name: formData.get("name") as string,
    description: (formData.get("description") as string) || null,
    rules: (formData.get("rules") as string) || null,
    city: (formData.get("city") as string) || null,
    amenities: formData.getAll("amenities") as string[],
  };

  if (dailyPriceRaw) updates.daily_price_jod = parseFloat(dailyPriceRaw);
  if (areaValueRaw) updates.area_value = parseFloat(areaValueRaw);
  const areaUnit = formData.get("area_unit") as string;
  if (areaUnit) updates.area_unit = areaUnit;
  if (maxPersonsRaw) updates.max_persons = parseInt(maxPersonsRaw, 10);
  if (pinLatRaw && pinLngRaw) {
    updates.pin_lat = parseFloat(pinLatRaw);
    updates.pin_lng = parseFloat(pinLngRaw);
  }
  if (boundaryRaw) {
    updates.boundary_points = JSON.parse(boundaryRaw);
  } else if (boundaryRaw === "") {
    updates.boundary_points = null;
  }

  const { error } = await admin
    .from("listings")
    .update(updates)
    .eq("id", id)
    .eq("owner_id", owner.id);

  if (error) throw new Error(error.message);

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/listings/${id}/edit`);
}

export async function publishListing(id: string): Promise<void> {
  const owner = await getCurrentOwner();
  if (!owner) throw new Error("Unauthorized");

  const admin = createAdmin();
  const { error } = await admin
    .from("listings")
    .update({ status: "published" })
    .eq("id", id)
    .eq("owner_id", owner.id);

  if (error) throw new Error(error.message);
  revalidatePath("/dashboard");
}

export async function unpublishListing(id: string): Promise<void> {
  const owner = await getCurrentOwner();
  if (!owner) throw new Error("Unauthorized");

  const admin = createAdmin();
  const { error } = await admin
    .from("listings")
    .update({ status: "unpublished" })
    .eq("id", id)
    .eq("owner_id", owner.id);

  if (error) throw new Error(error.message);
  revalidatePath("/dashboard");
}
