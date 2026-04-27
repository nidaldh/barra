'use client';

import { useTranslations, useLocale } from 'next-intl';
import { useRouter, usePathname, Link } from '@/i18n/navigation';
import Icon from './Icon';
import Btn from './Btn';

interface TopNavProps {
  role?: 'renter' | 'owner';
  currentPage?: string;
  ownerPhone?: string;
}

export default function TopNav({ role = 'renter', currentPage, ownerPhone }: TopNavProps) {
  const t = useTranslations('Nav');
  const tApp = useTranslations('App');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  function toggleLang() {
    const nextLocale = locale === 'ar' ? 'en' : 'ar';
    router.replace(pathname, { locale: nextLocale });
  }

  return (
    <header
      className="sticky top-0 z-40 border-b"
      style={{ background: 'var(--paper)', borderColor: 'var(--line)', backdropFilter: 'blur(12px)' }}
    >
      <div className="mx-auto max-w-[1400px] px-5 h-14 flex items-center gap-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <span
            className="relative inline-flex items-center justify-center w-8 h-8 rounded-md"
            style={{ background: 'var(--ink)', color: 'var(--cream)' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M4 20 L 12 6 L 20 20 Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/>
              <circle cx="12" cy="14" r="1.5" fill="currentColor"/>
            </svg>
          </span>
          <span className="text-xl font-bold tracking-tight" style={{ color: 'var(--ink)' }}>
            {tApp('name')}
          </span>
        </Link>

        {/* Nav links */}
        {role === 'renter' && (
          <nav className="hidden md:flex items-center gap-1 text-sm">
            <Link
              href="/"
              className="px-3 py-1.5 rounded-md"
              style={currentPage === 'home' ? { background: 'var(--sand)', fontWeight: 600 } : { color: 'var(--ink-2)' }}
            >
              {t('browse')}
            </Link>
          </nav>
        )}
        {role === 'owner' && (
          <nav className="hidden md:flex items-center gap-1 text-sm">
            <Link
              href="/dashboard"
              className="px-3 py-1.5 rounded-md"
              style={currentPage === 'dashboard' ? { background: 'var(--sand)', fontWeight: 600 } : { color: 'var(--ink-2)' }}
            >
              {t('dashboard')}
            </Link>
            <Link
              href="/dashboard/bookings"
              className="px-3 py-1.5 rounded-md inline-flex items-center gap-2"
              style={currentPage === 'bookings' ? { background: 'var(--sand)', fontWeight: 600 } : { color: 'var(--ink-2)' }}
            >
              {t('bookings')}
            </Link>
          </nav>
        )}

        <div className="flex-1" />

        {/* Lang toggle */}
        <button
          onClick={toggleLang}
          className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs"
          style={{ background: 'var(--sand)', fontFamily: 'var(--font-mono)' }}
        >
          <Icon name="globe" size={13} />
          {t('switchLang')}
        </button>

        {/* Auth */}
        {role === 'renter' ? (
          <>
            <Link href="/login" className="text-sm px-2 py-1.5 hidden sm:inline-flex" style={{ color: 'var(--stone)' }}>
              {t('login')}
            </Link>
            <Btn variant="olive" size="sm" icon="plus">
              <Link href="/dashboard/listings/new">{t('listMyLand')}</Link>
            </Btn>
          </>
        ) : (
          <>
            {ownerPhone && (
              <span className="text-xs hidden lg:inline num" style={{ color: 'var(--stone)' }} dir="ltr">
                {ownerPhone}
              </span>
            )}
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-sm px-2.5 py-1.5 rounded-md"
              style={{ color: 'var(--stone)' }}
            >
              <Icon name="logout" size={14} />
              {t('logout')}
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
