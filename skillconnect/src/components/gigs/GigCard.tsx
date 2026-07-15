'use client';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { type Gig, type GigStatus } from '@/types';
import { formatCurrency, formatDate } from '@/lib/utils';

interface GigCardProps {
  gig: Gig;
  onApply?: (gig: Gig) => void;
  onSave?: (gig: Gig) => void;
  onRemove?: () => void;
  onEdit?: (gig: Gig) => void;
  onDelete?: (gigId: string) => void;
  onComplete?: (gigId: string) => void;
  onViewApplicants?: (gigId: string) => void;
  showActions?: 'apply' | 'manage' | 'saved';
}

export function GigCard({ gig, onApply, onSave, onRemove, onEdit, onDelete, onComplete, onViewApplicants, showActions = 'apply' }: GigCardProps) {
  return (
    <div className="bg-card border border-border rounded-xl p-5 flex flex-col gap-3 hover:border-border-h transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display font-semibold text-sm leading-snug flex-1">{gig.title}</h3>
        <Badge variant={gig.status as GigStatus} />
      </div>

      {gig.description && (
        <p className="text-text2 text-xs leading-relaxed line-clamp-2">{gig.description}</p>
      )}

      <div className="flex flex-wrap gap-1.5">
        {gig.skill_name && (
          <span className="px-2 py-0.5 bg-amber/10 border border-amber/20 text-amber text-xs font-mono rounded">
            {gig.skill_name}
          </span>
        )}
        {gig.location_type && (
          <span className="px-2 py-0.5 bg-surface border border-border text-text2 text-xs font-mono rounded">
            {gig.location_type}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between mt-auto pt-1 border-t border-border">
        <div>
          <div className="font-mono font-semibold text-amber text-base">{formatCurrency(gig.budget)}</div>
          <div className="font-mono text-xs text-muted">Due: {formatDate(gig.deadline)}</div>
        </div>

        <div className="flex gap-2">
          {showActions === 'apply' && (
            <>
              {onApply && (
                <Button size="sm" onClick={() => onApply(gig)}>Apply →</Button>
              )}
              {onSave && (
                <Button size="sm" variant="ghost" onClick={() => onSave(gig)}>❤️</Button>
              )}
            </>
          )}

          {showActions === 'manage' && (
            <>
              {onViewApplicants && <Button size="sm" variant="outline" onClick={() => onViewApplicants(gig.id)}>👥 Applicants</Button>}
              {onEdit && gig.status !== 'completed' && <Button size="sm" variant="blue" onClick={() => onEdit(gig)}>Edit</Button>}
              {onComplete && gig.status !== 'completed' && <Button size="sm" variant="success" onClick={() => onComplete(gig.id)}>✅ Done</Button>}
              {onDelete && gig.status === 'open' && <Button size="sm" variant="danger" onClick={() => onDelete(gig.id)}>🗑</Button>}
            </>
          )}

          {showActions === 'saved' && onRemove && (
            <Button size="sm" variant="danger" onClick={onRemove}>Remove</Button>
          )}
        </div>
      </div>
    </div>
  );
}
