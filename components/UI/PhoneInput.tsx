'use client';

import { useState, useEffect } from 'react';
import Icon from './Icon';

interface Country {
  code: string;
  flag: string;
  prefix: string;
}

const COUNTRIES: Country[] = [
  { code: 'JO', flag: '🇯🇴', prefix: '+962' },
  { code: 'PS', flag: '🇵🇸', prefix: '+970' },
  { code: 'SA', flag: '🇸🇦', prefix: '+966' },
  { code: 'AE', flag: '🇦🇪', prefix: '+971' },
  { code: 'QA', flag: '🇶🇦', prefix: '+974' },
  { code: 'KW', flag: '🇰🇼', prefix: '+965' },
  { code: 'BH', flag: '🇧🇭', prefix: '+973' },
  { code: 'OM', flag: '🇴🇲', prefix: '+968' },
  { code: 'EG', flag: '🇪🇬', prefix: '+20' },
];

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
  className?: string;
}

export default function PhoneInput({ value, onChange, required, placeholder, className = '' }: PhoneInputProps) {
  // Try to parse initial value to find country prefix
  const initialCountry = COUNTRIES.find((c) => value.startsWith(c.prefix)) || COUNTRIES[0];
  const initialNumber = value.startsWith(initialCountry.prefix) ? value.slice(initialCountry.prefix.length) : value;

  const [country, setCountry] = useState<Country>(initialCountry);
  const [localNumber, setLocalNumber] = useState(initialNumber);

  useEffect(() => {
    // If external value changes and doesn't match current state, update state
    // But be careful with partial typing. 
    // Actually, it's better to let PhoneInput control the state and just bubble up the full number.
  }, [value]);

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = COUNTRIES.find((c) => c.code === e.target.value) || COUNTRIES[0];
    setCountry(selected);
    onChange(selected.prefix + localNumber);
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, ''); // only digits
    setLocalNumber(val);
    onChange(country.prefix + val);
  };

  return (
    <div className={`flex items-stretch gap-0 ${className}`}>
      {/* Country Select */}
      <div className="relative border-e-0" style={{ minWidth: '90px' }}>
        <select
          value={country.code}
          onChange={handleCountryChange}
          className="appearance-none block w-full h-full ps-3 pe-8 py-2 text-sm cursor-pointer"
          style={{
            background: 'var(--cream)',
            border: '1px solid var(--line-2)',
            borderTopRightRadius: 0,
            borderBottomRightRadius: 0,
            borderRadius: 'var(--r-sm)',
            color: 'var(--ink)',
          }}
        >
          {COUNTRIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.flag} {c.prefix}
            </option>
          ))}
        </select>
        <div className="absolute inset-y-0 end-2 flex items-center pointer-events-none opacity-50">
          <Icon name="chevron-down" size={12} />
        </div>
      </div>

      {/* Number Input */}
      <div className="relative flex-1">
        <Icon 
          name="whatsapp" 
          size={14} 
          className="absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" 
          style={{ color: 'var(--stone)' } as React.CSSProperties} 
        />
        <input
          type="tel"
          inputMode="tel"
          required={required}
          value={localNumber}
          onChange={handleNumberChange}
          placeholder={placeholder || '7XXXXXXXX'}
          dir="ltr"
          className="block w-full ps-9 pe-3 py-2 text-sm"
          style={{
            background: 'var(--cream)',
            border: '1px solid var(--line-2)',
            borderTopLeftRadius: 0,
            borderBottomLeftRadius: 0,
            borderRadius: 'var(--r-sm)',
            color: 'var(--ink)',
            fontFamily: 'var(--font-mono)',
            borderInlineStartWidth: 0
          }}
        />
      </div>
    </div>
  );
}
