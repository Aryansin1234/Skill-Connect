import { param } from '../types';
import { Router, Request, Response } from 'express';
import auth from '../middleware/auth';
import * as notifService from '../services/notification.service';

const router = Router();

router.get('/', auth, async (req: Request, res: Response) => {
  try {
    const notifications = await notifService.getNotifications(req.user!.id);
    res.json({ success: true, notifications });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to load notifications' }); }
});

router.patch('/:id/read', auth, async (req: Request, res: Response) => {
  try {
    const notification = await notifService.markNotificationRead(param(req.params.id), req.user!.id);
    if (!notification) { res.status(404).json({ success: false, message: 'Notification not found' }); return; }
    res.json({ success: true, notification });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to update notification' }); }
});

export default router;
