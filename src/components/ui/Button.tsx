import type { ButtonHTMLAttributes } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'md' | 'sm';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const BASE =
  'inline-flex items-center justify-center gap-1.5 rounded-md border border-transparent font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-55';

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-white enabled:hover:bg-primary-dark',
  secondary:
    'border-slate-200 bg-white text-slate-900 enabled:hover:bg-slate-100',
  ghost:
    'bg-transparent text-slate-500 enabled:hover:bg-slate-100 enabled:hover:text-slate-900',
  danger:
    'border-red-200 bg-transparent text-red-600 enabled:hover:bg-red-50',
};

const SIZES: Record<ButtonSize, string> = {
  md: 'px-4 py-2.5 text-sm',
  sm: 'px-3 py-1.5 text-[0.8rem]',
};

export function Button({
  variant = 'secondary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${className}`.trim()}
      {...props}
    />
  );
}
