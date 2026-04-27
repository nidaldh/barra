import { setRequestLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import LoginForm from './LoginForm';
import TopNav from '@/components/UI/TopNav';

export default async function LoginPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Login');

  return (
    <main style={{ background: 'var(--cream)', minHeight: '100vh' }}>
      <TopNav role="renter" />
      <div className="flex items-center justify-center px-5 py-12 min-h-[calc(100vh-56px)]">
        <div className="w-full max-w-sm">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="text-xs uppercase tracking-widest mb-2" style={{ fontFamily: 'var(--font-mono)', color: 'var(--olive-deep)' }}>
              للأعضاء
            </div>
            <h1 className="text-3xl font-bold" style={{ color: 'var(--ink)' }}>{t('title')}</h1>
            <p className="text-sm mt-2" style={{ color: 'var(--stone)' }}>{t('subtitle')}</p>
          </div>

          {/* Card */}
          <div className="rounded-xl p-6" style={{ background: 'var(--paper)', border: '1px solid var(--line)', boxShadow: 'var(--shadow-sm)' }}>
            <LoginForm />
          </div>

          <div className="text-center mt-4">
            <Link href="/" className="text-xs" style={{ color: 'var(--stone)' }}>
              ← Barra
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
