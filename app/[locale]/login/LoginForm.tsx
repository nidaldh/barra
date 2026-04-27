'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import Icon from '@/components/UI/Icon';
import Btn from '@/components/UI/Btn';
import PhoneInput from '@/components/UI/PhoneInput';

type Step = 'phone' | 'code';

const inputStyle: React.CSSProperties = {
  background: 'var(--cream)',
  border: '1px solid var(--line-2)',
  borderRadius: 'var(--r-sm)',
  color: 'var(--ink)',
};

export default function LoginForm() {
  const t = useTranslations('Login');
  const locale = useLocale();
  const router = useRouter();
  const [step, setStep] = useState<Step>('phone');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function requestCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch('/api/otp/request', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ phone, locale }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error === 'too_many_attempts' ? t('errors.tooManyAttempts') : t('errors.invalidPhone'));
        return;
      }
      setStep('code');
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch('/api/otp/verify', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ phone, code }),
      });
      if (!res.ok) {
        setError(t('errors.invalidCode'));
        return;
      }
      router.replace('/dashboard');
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  if (step === 'phone') {
    return (
      <form onSubmit={requestCode} className="space-y-4">
        <label className="block">
          <span className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--ink-2)' }}>{t('phoneLabel')}</span>
          <PhoneInput
            required
            value={phone}
            onChange={(val) => setPhone(val)}
          />
        </label>
        {error && <p className="text-sm" style={{ color: 'var(--clay-deep)' }}>{error}</p>}
        <Btn type="submit" variant="olive" size="lg" className="w-full" icon="whatsapp" loading={busy}>
          {t('send')}
        </Btn>
      </form>
    );
  }

  return (
    <form onSubmit={verifyCode} className="space-y-4">
      <div className="text-center text-sm pb-1" style={{ color: 'var(--stone)' }}>
        {t('codeSentTo')} <span className="num" dir="ltr">{phone}</span>
      </div>
      <label className="block">
        <span className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--ink-2)' }}>{t('codeLabel')}</span>
        <input
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="\d{6}"
          required
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder={t('codePlaceholder')}
          dir="ltr"
          className="block w-full px-3 py-2.5 text-2xl text-center tracking-[0.5em]"
          style={{ ...inputStyle, fontFamily: 'var(--font-mono)' }}
        />
      </label>
      {error && <p className="text-sm" style={{ color: 'var(--clay-deep)' }}>{error}</p>}
      <Btn type="submit" variant="olive" size="lg" className="w-full" loading={busy}>
        {t('verify')}
      </Btn>
      <button
        type="button"
        onClick={() => setStep('phone')}
        className="w-full text-xs"
        style={{ color: 'var(--stone)' }}
      >
        {t('changeNumber')}
      </button>
    </form>
  );
}
