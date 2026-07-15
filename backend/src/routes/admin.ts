import { Router, Request, Response } from 'express';
import auth from '../middleware/auth';
import * as adminService from '../services/admin.service';
import * as profileService from '../services/profile.service';

const router = Router();

async function checkAdmin(req: Request, res: Response): Promise<boolean> {
  const ok = await adminService.isAdmin(req.user!.id);
  if (!ok) { res.status(403).json({ success: false, message: 'Admin access required' }); }
  return ok;
}

router.get('/stats', auth, async (req: Request, res: Response) => {
  try {
    if (!await checkAdmin(req, res)) return;
    const stats = await adminService.getAdminStats();
    res.json({ success: true, stats });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to load admin stats' }); }
});

router.get('/applications', auth, async (req: Request, res: Response) => {
  try {
    if (!await checkAdmin(req, res)) return;
    const applications = await adminService.getAdminApplications();
    res.json({ success: true, applications });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to load applications' }); }
});

router.get('/assignments', auth, async (req: Request, res: Response) => {
  try {
    if (!await checkAdmin(req, res)) return;
    const assignments = await adminService.getAdminAssignments();
    res.json({ success: true, assignments });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to load assignments' }); }
});

router.get('/payments', auth, async (req: Request, res: Response) => {
  try {
    if (!await checkAdmin(req, res)) return;
    const payments = await adminService.getAdminPayments();
    res.json({ success: true, payments });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to load payments' }); }
});

router.get('/users', auth, async (req: Request, res: Response) => {
  try {
    if (!await checkAdmin(req, res)) return;
    const users = await profileService.getAllProfiles();
    res.json({ success: true, users });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to load users' }); }
});

export default router;
