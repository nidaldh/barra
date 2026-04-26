import { setRequestLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <main className="flex-1 flex flex-col">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">
          <Link href="/" className="font-bold text-xl text-emerald-700">
            {t("App.name")}
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/login" className="text-stone-700 hover:text-stone-900">
              {t("Nav.login")}
            </Link>
            <Link
              href="/dashboard/listings/new"
              className="rounded-md bg-emerald-600 px-3 py-1.5 text-white hover:bg-emerald-700"
            >
              {t("Nav.listMyLand")}
            </Link>
          </nav>
        </div>
      </header>
      <section className="flex-1 mx-auto max-w-6xl w-full px-4 py-8">
        <h1 className="text-2xl font-bold mb-1">{t("Home.title")}</h1>
        <p className="text-stone-600 mb-6">{t("Home.subtitle")}</p>
        <div className="rounded-lg border border-dashed border-stone-300 bg-white h-[480px] flex items-center justify-center text-stone-400">
          {/* Map placeholder — wired up in step 6 */}
          Map will render here
        </div>
      </section>
    </main>
  );
}
