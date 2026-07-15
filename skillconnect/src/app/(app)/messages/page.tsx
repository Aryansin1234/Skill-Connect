'use client';

import { useState, useEffect, useRef } from 'react';
import { useMessages } from '@/hooks/useMessages';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { formatTime } from '@/lib/utils';

export default function MessagesPage() {
  const userId = typeof window !== 'undefined' ? localStorage.getItem('userId') : null;
  const { conversations, messages, activeChat, onlineUsers, typing, openChat, sendMessage, emitTyping } = useMessages(userId);
  const [input, setInput] = useState('');
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (boxRef.current) boxRef.current.scrollTop = boxRef.current.scrollHeight;
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    await sendMessage(input);
    setInput('');
  };

  const activeName = conversations.find(c => c.partner_id === activeChat)?.partner_name || 'User';

  return (
    <div className="page-in h-[calc(100vh-120px)] flex gap-4">
      {/* Sidebar */}
      <div className="w-72 bg-card border border-border rounded-xl flex flex-col overflow-hidden flex-shrink-0">
        <div className="px-4 py-3 border-b border-border font-display font-semibold text-sm">Messages</div>
        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <div className="p-6 text-center text-muted font-mono text-xs">No conversations yet</div>
          ) : (
            conversations.map((c, i) => (
              <button key={c.partner_id} onClick={() => openChat(c.partner_id)}
                className={`w-full flex items-center gap-3 p-3 border-b border-border/50 hover:bg-surface transition-colors text-left ${activeChat === c.partner_id ? 'bg-amber/5 border-l-2 border-l-amber' : ''}`}>
                <div className="relative">
                  <Avatar name={c.partner_name} index={i} size="sm" />
                  {onlineUsers.includes(c.partner_id) && <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green rounded-full border-2 border-card" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-sm font-semibold truncate">{c.partner_name}</span>
                    {c.unread_count > 0 && <span className="bg-amber text-black text-xs font-mono font-bold px-1.5 py-0.5 rounded-full">{c.unread_count}</span>}
                  </div>
                  <div className="font-mono text-xs text-muted truncate">{c.last_message}</div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Chat main */}
      <div className="flex-1 bg-card border border-border rounded-xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 border-b border-border flex items-center gap-3">
          {activeChat ? (
            <>
              <Avatar name={activeName} index={0} size="sm" />
              <div>
                <div className="font-display font-semibold text-sm">{activeName}</div>
                <div className="font-mono text-xs text-muted">
                  {typing ? <span className="text-amber">Typing…</span> : onlineUsers.includes(activeChat) ? <span className="text-green">Online</span> : 'Offline'}
                </div>
              </div>
            </>
          ) : (
            <div className="font-mono text-xs text-muted">Select a conversation</div>
          )}
        </div>

        {/* Messages */}
        <div ref={boxRef} className="flex-1 overflow-y-auto p-4 flex flex-col gap-2">
          {!activeChat ? (
            <div className="flex-1 flex flex-col items-center justify-center text-muted">
              <div className="text-4xl mb-3">💬</div>
              <p className="font-mono text-sm">Choose a conversation to start chatting</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-muted font-mono text-sm">No messages yet. Say hi! 👋</div>
          ) : (
            messages.map(m => {
              const isMe = m.sender_id === userId;
              return (
                <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-xs lg:max-w-md px-3 py-2 rounded-xl text-sm ${isMe ? 'bg-amber/20 text-text rounded-br-sm' : 'bg-surface border border-border rounded-bl-sm'}`}>
                    <div>{m.message}</div>
                    <div className="font-mono text-xs text-muted mt-1 text-right">{formatTime(m.created_at)}</div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Input */}
        <div className="px-4 py-3 border-t border-border flex gap-2">
          <input
            value={input}
            onChange={e => { setInput(e.target.value); emitTyping(); }}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
            placeholder={activeChat ? 'Type a message…' : 'Select a conversation first'}
            disabled={!activeChat}
            className="flex-1 bg-surface border border-border rounded-sm px-3 py-2 text-sm text-text placeholder:text-muted focus:border-amber focus:outline-none transition-colors disabled:opacity-50"
          />
          <Button onClick={handleSend} disabled={!activeChat || !input.trim()}>Send</Button>
        </div>
      </div>
    </div>
  );
}
