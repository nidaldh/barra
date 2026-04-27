'use client';

import Icon, { type IconName } from './Icon';

type BtnVariant = 'primary' | 'olive' | 'secondary' | 'ghost' | 'danger' | 'success';
type BtnSize = 'sm' | 'md' | 'lg';

interface BtnProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: BtnVariant;
  size?: BtnSize;
  icon?: IconName;
  iconEnd?: IconName;
  loading?: boolean;
}

const variantStyles: Record<BtnVariant, React.CSSProperties> = {
  primary:   { background: 'var(--ink)',       color: 'var(--paper)',    border: '1px solid var(--ink)' },
  olive:     { background: 'var(--olive)',      color: '#fff',            border: '1px solid var(--olive)' },
  secondary: { background: 'var(--paper)',      color: 'var(--ink)',      border: '1px solid var(--line-2)' },
  ghost:     { background: 'transparent',       color: 'var(--ink-2)',    border: '1px solid transparent' },
  danger:    { background: 'transparent',       color: 'var(--clay-deep)', border: '1px solid var(--clay-tint)' },
  success:   { background: 'var(--moss)',       color: '#fff',            border: '1px solid var(--moss)' },
};

const sizeClasses: Record<BtnSize, string> = {
  sm: 'px-3 py-1.5 text-xs gap-1.5',
  md: 'px-4 py-2 text-sm gap-2',
  lg: 'px-5 py-2.5 text-base gap-2',
};

const iconSize: Record<BtnSize, number> = { sm: 13, md: 15, lg: 16 };

export default function Btn({
  variant = 'primary',
  size = 'md',
  icon,
  iconEnd,
  loading,
  children,
  className = '',
  style,
  disabled,
  ...rest
}: BtnProps) {
  const isDisabled = disabled || loading;
  return (
    <button
      {...rest}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center font-medium rounded-md transition-opacity hover:opacity-90 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed ${sizeClasses[size]} ${className}`}
      style={{ ...variantStyles[variant], ...style }}
    >
      {loading ? (
        <svg width={iconSize[size]} height={iconSize[size]} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="animate-spin">
          <path d="M12 2 a 10 10 0 0 1 10 10" opacity="0.4"/>
          <path d="M22 12 a 10 10 0 0 1 -20 0"/>
        </svg>
      ) : icon ? (
        <Icon name={icon} size={iconSize[size]} />
      ) : null}
      {children}
      {!loading && iconEnd && <Icon name={iconEnd} size={iconSize[size]} />}
    </button>
  );
}
