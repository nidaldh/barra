import { setRequestLocale } from "next-intl/server";
import { getCurrentOwner } from "@/lib/auth/current-user";
import { redirect } from "@/i18n/navigation";
import ListingForm from "@/components/Listing/ListingForm";

export default async function NewListingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const owner = await getCurrentOwner();
  if (!owner) redirect({ href: "/login", locale });

  return (
    <div className="px-4 py-6">
      <ListingForm locale={locale} />
    </div>
  );
}
