import { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'ghost' | 'success' | 'danger' | 'blue' | 'outline';
type Size = 'sm' | 'md' | 'lg';

const variantClasses: Record<Variant, string> = {
  primary: 'bg-gradient-to-br from-amber to-amber2 text-black font-bold hover:opacity-90 hover:-translate-y-px shadow-md',
  ghost:   'bg-transparent border border-border text-text2 hover:border-amber hover:text-amber',
  success: 'bg-green/20 border border-green/30 text-green hover:bg-green/30',
  danger:  'bg-red/10 border border-red/20 text-red hover:bg-red/20',
  blue:    'bg-blue/10 border border-blue/20 text-blue hover:bg-blue/20',
  outline: 'bg-transparent border border-border text-text hover:bg-surface',
};

const sizeClasses: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-xs rounded-sm',
  md: 'px-4 py-2 text-sm rounded',
  lg: 'px-6 py-3 text-base rounded',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

export function Button({ variant = 'primary', size = 'md', loading, className = '', children, disabled, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-1.5 font-body transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    >
      {loading ? (
        <span className="inline-block w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : null}
      {children}
    </button>
  );
}
