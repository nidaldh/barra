import { redirect } from '@/i18n/navigation';
import { setRequestLocale } from 'next-intl/server';
import { getCurrentOwner } from '@/lib/auth/current-user';
import TopNav from '@/components/UI/TopNav';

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
    redirect({ href: '/login', locale });
  }

  return (
    <div className="flex-1 flex flex-col" style={{ background: 'var(--cream)', minHeight: '100vh' }}>
      <TopNav role="owner" ownerPhone={owner!.phone} />
      <main className="flex-1 mx-auto w-full max-w-[1400px] px-5 py-8">
        {children}
      </main>
    </div>
  );
}
