'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { api } from '@/lib/api';
import { toast } from '@/components/ui/Toast';
import { type Gig } from '@/types';

interface ApplyModalProps {
  gig: Gig | null;
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function ApplyModal({ gig, open, onClose, onSuccess }: ApplyModalProps) {
  const [bid, setBid] = useState('');
  const [proposal, setProposal] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    const bidNum = parseInt(bid);
    if (!bidNum || bidNum < 1) { setError('Enter a valid bid amount.'); return; }
    setError('');
    setLoading(true);
    try {
      await api('/applications/apply', {
        method: 'POST',
        body: { gig_id: gig?.id, bid_amount: bidNum, proposal },
      });
      toast('Application submitted! 🎉');
      setBid('');
      setProposal('');
      onClose();
      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Apply for Gig">
      {gig && (
        <>
          <p className="text-text2 text-sm mb-4 font-mono">{gig.title}</p>
          <div className="flex flex-col gap-4">
            <div>
              <label className="block font-mono text-xs text-muted uppercase tracking-wide mb-1.5">Your Bid (₹)</label>
              <input
                type="number"
                min="1"
                value={bid}
                onChange={e => setBid(e.target.value)}
                placeholder={`Suggested: ₹${gig.budget}`}
                className="w-full bg-surface border border-border rounded-sm px-3 py-2 text-text text-sm focus:border-amber focus:outline-none transition-colors"
              />
            </div>
            <div>
              <label className="block font-mono text-xs text-muted uppercase tracking-wide mb-1.5">Proposal (optional)</label>
              <textarea
                value={proposal}
                onChange={e => setProposal(e.target.value)}
                rows={3}
                placeholder="Briefly explain why you're the right person..."
                className="w-full bg-surface border border-border rounded-sm px-3 py-2 text-text text-sm resize-none focus:border-amber focus:outline-none transition-colors"
              />
            </div>
            {error && <p className="text-red text-xs font-mono">{error}</p>}
            <Button onClick={handleSubmit} loading={loading} className="w-full">
              Submit Application →
            </Button>
          </div>
        </>
      )}
    </Modal>
  );
}
