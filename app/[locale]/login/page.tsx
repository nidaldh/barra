import { setRequestLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import LoginForm from "./LoginForm";

export default async function LoginPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Login");

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
        <Link
          href="/"
          className="mb-4 block text-sm text-stone-500 hover:text-stone-700"
        >
          ← Barra
        </Link>
        <h1 className="mb-6 text-xl font-semibold">{t("title")}</h1>
        <LoginForm />
      </div>
    </main>
  );
}
