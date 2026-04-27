import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { getCurrentOwner } from "@/lib/auth/current-user";
import { redirect } from "@/i18n/navigation";
import { createAdmin } from "@/lib/supabase/server";
import ListingForm from "@/components/Listing/ListingForm";

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  const owner = await getCurrentOwner();
  if (!owner) redirect({ href: "/login", locale });

  const admin = createAdmin();

  const { data: listing } = await admin
    .from("listings")
    .select("*")
    .eq("id", id)
    .eq("owner_id", owner!.id)
    .maybeSingle();

  if (!listing) notFound();

  const { data: photosRaw } = await admin
    .from("listing_photos")
    .select("*")
    .eq("listing_id", id)
    .order("position", { ascending: true });

  const photos = photosRaw ?? [];

  return (
    <div className="px-4 py-6">
      <ListingForm
        listing={listing}
        locale={locale}
        photos={photos}
        ownerId={owner!.id}
      />
    </div>
  );
}
