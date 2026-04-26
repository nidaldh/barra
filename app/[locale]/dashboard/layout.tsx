import { redirect } from "@/i18n/navigation";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getCurrentOwner } from "@/lib/auth/current-user";
import LogoutButton from "./LogoutButton";

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const owner = await getCurrentOwner();
  if (!owner) {
    redirect({ href: "/login", locale });
  }
  const t = await getTranslations();

  return (
    <div className="flex-1 flex flex-col">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">
          <Link href="/" className="font-bold text-xl text-emerald-700">
            {t("App.name")}
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/dashboard" className="text-stone-700 hover:text-stone-900">
              {t("Dashboard.myListings")}
            </Link>
            <Link
              href="/dashboard/bookings"
              className="text-stone-700 hover:text-stone-900"
            >
              {t("Dashboard.incomingRequests")}
            </Link>
            <span className="text-stone-400 hidden sm:inline" dir="ltr">
              {owner!.phone}
            </span>
            <LogoutButton />
          </nav>
        </div>
      </header>
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8">
        {children}
      </main>
    </div>
  );
}
