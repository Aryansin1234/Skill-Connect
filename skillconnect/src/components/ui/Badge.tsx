import { badgeConfig, type BadgeVariant } from '@/lib/utils';

interface BadgeProps {
  variant: BadgeVariant;
  className?: string;
}

export function Badge({ variant, className = '' }: BadgeProps) {
  const cfg = badgeConfig[variant] ?? { label: variant, classes: 'bg-muted/20 text-text2 border border-border' };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-medium ${cfg.classes} ${className}`}>
      {cfg.label}
    </span>
  );
}
