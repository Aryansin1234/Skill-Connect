'use client';

import { useState, useEffect, useRef } from 'react';

interface ToastState { message: string; type: 'success' | 'error'; visible: boolean; }
let showToastFn: ((msg: string, type?: 'success' | 'error') => void) | null = null;

export function toast(message: string, type: 'success' | 'error' = 'success') {
  showToastFn?.(message, type);
}

export function Toast() {
  const [state, setState] = useState<ToastState>({ message: '', type: 'success', visible: false });
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    showToastFn = (message, type = 'success') => {
      if (timerRef.current) clearTimeout(timerRef.current);
      setState({ message, type, visible: true });
      timerRef.current = setTimeout(() => setState(s => ({ ...s, visible: false })), 3000);
    };
    return () => { showToastFn = null; };
  }, []);

  if (!state.visible) return null;

  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded font-mono text-sm shadow-lg fade-in
      ${state.type === 'success' ? 'bg-surface border border-green/30 text-green' : 'bg-surface border border-red/30 text-red'}`}>
      <span>{state.type === 'success' ? '✓' : '✕'}</span>
      <span>{state.message}</span>
    </div>
  );
}
