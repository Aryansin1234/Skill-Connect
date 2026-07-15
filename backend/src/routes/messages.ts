import { param } from '../types';
import { Router, Request, Response } from 'express';
import auth from '../middleware/auth';
import * as msgService from '../services/message.service';
import * as notifService from '../services/notification.service';
import supabase from '../db/supabase';

const router = Router();

router.post('/send', auth, async (req: Request, res: Response) => {
  try {
    const { receiver_id, message } = req.body;
    if (!receiver_id || !message?.trim()) { res.status(400).json({ success: false, message: 'receiver_id and message are required' }); return; }
    if (message.trim().length > 1000) { res.status(400).json({ success: false, message: 'Message cannot exceed 1000 characters' }); return; }
    if (receiver_id === req.user!.id) { res.status(400).json({ success: false, message: 'Cannot message yourself' }); return; }
    const { data: receiver } = await supabase.from('profiles').select('user_id').eq('user_id', receiver_id).maybeSingle();
    if (!receiver) { res.status(404).json({ success: false, message: 'Receiver not found' }); return; }
    const msg = await msgService.sendMessage(req.user!.id, receiver_id, message.trim());
    const io = req.app.get('io');
    io?.to(receiver_id).emit('receive_message', { id: msg.id, sender_id: req.user!.id, receiver_id, message: msg.message, created_at: msg.created_at });
    io?.to(receiver_id).emit('new_notification', { type: 'message', title: 'New Message', message: 'You received a new message' });
    await notifService.createNotification(receiver_id, 'New Message', 'You received a new message');
    res.json({ success: true, message: msg });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to send message' }); }
});

router.get('/conversations', auth, async (req: Request, res: Response) => {
  try {
    const conversations = await msgService.getConversations(req.user!.id);
    res.json({ success: true, conversations });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to load conversations' }); }
});

router.post('/read/:userId', auth, async (req: Request, res: Response) => {
  try {
    await msgService.markMessagesRead(param(req.params.userId), req.user!.id);
    res.json({ success: true });
  } catch (err) { console.error(err); res.status(500).json({ success: false }); }
});

router.get('/:userId', auth, async (req: Request, res: Response) => {
  try {
    const messages = await msgService.getMessagesBetween(req.user!.id, param(req.params.userId));
    res.json({ success: true, messages });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to load messages' }); }
});

export default router;
