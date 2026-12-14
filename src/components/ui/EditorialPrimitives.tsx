import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
} from 'react';

interface EditorialButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'link';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

export function EditorialButton({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  disabled,
  ...props
}: EditorialButtonProps) {
  const sizeClass =
    size === 'sm'
      ? 'h-10 px-6'
      : size === 'lg'
        ? 'h-14 px-10'
        : 'h-12 px-8';

  if (variant === 'primary') {
    return (
      <button
        disabled={disabled}
        className={`group relative inline-flex items-center justify-center overflow-hidden bg-[#1A1A1A] text-xs font-medium uppercase tracking-[0.2em] text-[#FFFFFF] shadow-[0_4px_16px_rgba(0,0,0,0.15)] transition-shadow duration-500 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.25)] focus-visible:ring-1 focus-visible:ring-[#1A1A1A] focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 ${sizeClass} ${className}`}
        {...props}
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 -translate-x-full bg-[#D4AF37] transition-transform duration-500 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] group-hover:translate-x-0"
        />
        <span className="relative z-10 inline-flex items-center gap-2">
          {children}
        </span>
      </button>
    );
  }

  if (variant === 'secondary') {
    return (
      <button
        disabled={disabled}
        className={`inline-flex items-center justify-center border border-[#1A1A1A] bg-transparent text-xs font-medium uppercase tracking-[0.2em] text-[#1A1A1A] transition-colors duration-500 ease-out hover:bg-[#1A1A1A] hover:text-[#FFFFFF] focus-visible:ring-1 focus-visible:ring-[#1A1A1A] focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 ${sizeClass} ${className}`}
        {...props}
      >
        <span className="inline-flex items-center gap-2">{children}</span>
      </button>
    );
  }

  return (
    <button
      disabled={disabled}
      className={`inline-flex items-center gap-1.5 bg-transparent text-xs font-medium uppercase tracking-[0.2em] text-[#1A1A1A] underline-offset-4 transition-colors duration-500 hover:text-[#D4AF37] hover:underline focus-visible:ring-1 focus-visible:ring-[#1A1A1A] focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

interface EditorialCardProps {
  featured?: boolean;
  className?: string;
  children: ReactNode;
}

export function EditorialCard({
  featured = false,
  className = '',
  children,
}: EditorialCardProps) {
  return (
    <article
      className={`border-t bg-transparent p-8 shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-all duration-700 ease-out hover:bg-[#F9F8F6]/60 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] ${
        featured
          ? 'border-t-4 border-t-[#D4AF37]'
          : 'border-t border-[#1A1A1A]'
      } ${className}`}
    >
      {children}
    </article>
  );
}

export function EditorialInput({
  className = '',
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`h-12 w-full border-b border-[#1A1A1A] bg-transparent px-0 py-2 text-sm text-[#1A1A1A] transition-colors duration-500 placeholder:font-editorial placeholder:italic placeholder:text-[#6C6863] focus-visible:border-[#D4AF37] focus-visible:outline-none ${className}`}
      {...props}
    />
  );
}

export function EditorialSelect({
  className = '',
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={`h-12 w-full border-b border-[#1A1A1A] bg-transparent px-0 py-2 text-sm text-[#1A1A1A] transition-colors duration-500 focus-visible:border-[#D4AF37] focus-visible:outline-none ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}
