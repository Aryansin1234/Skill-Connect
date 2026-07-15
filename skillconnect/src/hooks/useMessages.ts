'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { api } from '@/lib/api';
import { connectSocket } from '@/lib/socket';
import { type Message, type Conversation } from '@/types';

export function useMessages(userId: string | null) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [typing, setTyping] = useState(false);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadConversations = useCallback(async () => {
    if (!userId) return;
    try {
      const data = await api<{ success: boolean; conversations: Conversation[] }>('/messages/conversations');
      setConversations(data.conversations || []);
    } catch { /* ignore */ }
  }, [userId]);

  const loadMessages = useCallback(async (chatUserId: string) => {
    try {
      await api(`/messages/read/${chatUserId}`, { method: 'POST' });
      const data = await api<{ success: boolean; messages: Message[] }>(`/messages/${chatUserId}`);
      setMessages(data.messages || []);
    } catch { /* ignore */ }
  }, []);

  const openChat = useCallback(async (chatUserId: string) => {
    setActiveChat(chatUserId);
    await loadMessages(chatUserId);
    await loadConversations();
  }, [loadConversations, loadMessages]);

  const sendMessage = useCallback(async (text: string) => {
    if (!activeChat || !text.trim()) return;
    try {
      await api('/messages/send', { method: 'POST', body: { receiver_id: activeChat, message: text.trim() } });
      await loadMessages(activeChat);
    } catch { /* ignore */ }
  }, [activeChat, loadMessages]);

  const emitTyping = useCallback(() => {
    if (!userId || !activeChat) return;
    const socket = connectSocket(userId);
    socket.emit('typing', { receiver_id: activeChat });
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      socket.emit('stop_typing', { receiver_id: activeChat });
    }, 1000);
  }, [userId, activeChat]);

  useEffect(() => {
    if (!userId) return;
    const socket = connectSocket(userId);

    socket.on('receive_message', async (data: Message) => {
      await loadConversations();
      if (data.sender_id === activeChat) await loadMessages(activeChat);
    });
    socket.on('online_users', (users: string[]) => setOnlineUsers(users));
    socket.on('user_typing', () => { setTyping(true); });
    socket.on('user_stop_typing', () => setTyping(false));

    loadConversations();

    return () => {
      socket.off('receive_message');
      socket.off('online_users');
      socket.off('user_typing');
      socket.off('user_stop_typing');
    };
  }, [userId, activeChat, loadConversations, loadMessages]);

  return { conversations, messages, activeChat, onlineUsers, typing, openChat, sendMessage, emitTyping, loadConversations };
}
