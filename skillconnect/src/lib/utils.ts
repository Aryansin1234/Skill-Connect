export function avColor(i: number): string {
  const colors = [
    'from-orange-500 to-amber-600',
    'from-blue-500 to-blue-700',
    'from-green-500 to-emerald-600',
    'from-red-500 to-rose-600',
    'from-purple-500 to-violet-600',
    'from-orange-400 to-red-500',
    'from-cyan-400 to-teal-500',
    'from-yellow-400 to-amber-500',
  ];
  return colors[i % colors.length];
}

export function getInitial(name?: string): string {
  return (name || '?')[0].toUpperCase();
}

export function stars(rating: number): string {
  let s = '';
  for (let i = 1; i <= 5; i++) s += i <= Math.round(rating) ? '★' : '☆';
  return s;
}

export function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function formatDate(dateStr?: string): string {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatTime(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export type BadgeVariant = 'open' | 'in_progress' | 'assigned' | 'completed' | 'cancelled' |
                           'pending' | 'accepted' | 'rejected' | 'paid';

export const badgeConfig: Record<BadgeVariant, { label: string; classes: string }> = {
  open:        { label: 'Open',        classes: 'bg-green/10 text-green border border-green/20' },
  in_progress: { label: 'In Progress', classes: 'bg-amber/10 text-amber border border-amber/20' },
  assigned:    { label: 'Assigned',    classes: 'bg-amber/10 text-amber border border-amber/20' },
  completed:   { label: 'Completed',   classes: 'bg-muted/20 text-text2 border border-border' },
  cancelled:   { label: 'Cancelled',   classes: 'bg-red/10 text-red border border-red/20' },
  pending:     { label: 'Pending',     classes: 'bg-blue/10 text-blue border border-blue/20' },
  accepted:    { label: 'Accepted',    classes: 'bg-green/10 text-green border border-green/20' },
  rejected:    { label: 'Rejected',    classes: 'bg-red/10 text-red border border-red/20' },
  paid:        { label: 'Paid',        classes: 'bg-green/10 text-green border border-green/20' },
};
