import { LoaderCircle } from 'lucide-react';
import type { ButtonHTMLAttributes } from 'react';

const VARIANTS = {
  primary: 'bg-forest text-white hover:bg-forest-hover border-forest hover:border-forest-hover',
  secondary: 'bg-surface text-ink border-sage-muted hover:bg-sage',
  ghost: 'border-transparent text-forest hover:bg-sage',
};

export function buttonClass(variant: keyof typeof VARIANTS = 'primary'): string {
  return `inline-flex h-11 items-center justify-center gap-2 rounded-[10px] border px-4 text-sm font-semibold transition-colors duration-150 disabled:opacity-50 disabled:pointer-events-none ${VARIANTS[variant]}`;
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANTS;
  loading?: boolean;
}

export function Button({ variant, loading, disabled, children, className = '', type = 'button', ...rest }: Props) {
  return (
    <button type={type} className={`${buttonClass(variant)} ${className}`} disabled={disabled || loading} aria-busy={loading} {...rest}>
      {loading && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}
