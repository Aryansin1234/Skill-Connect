import { param } from '../types';
import { Router, Request, Response } from 'express';
import auth from '../middleware/auth';
import * as appService from '../services/application.service';
import * as gigService from '../services/gig.service';
import * as notifService from '../services/notification.service';
import supabase from '../db/supabase';

const router = Router();

router.post('/apply', auth, async (req: Request, res: Response) => {
  try {
    const { gig_id, proposal, bid_amount } = req.body;
    if (!gig_id) { res.status(400).json({ success: false, message: 'gig_id is required' }); return; }
    const gig = await gigService.getGigById(gig_id);
    if (gig?.created_by === req.user!.id) { res.status(400).json({ success: false, message: 'You cannot apply to your own gig' }); return; }
    const { data: existing } = await supabase.from('applications').select('id').eq('gig_id', gig_id).eq('applicant_id', req.user!.id).maybeSingle();
    if (existing) { res.status(400).json({ success: false, message: 'You have already applied to this gig' }); return; }
    const application = await appService.createApplication(gig_id, req.user!.id, proposal, bid_amount);
    if (gig) await notifService.createNotification(gig.created_by, 'New Application', `${req.user!.email} applied to "${gig.title}"`);
    res.status(201).json({ success: true, application });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to submit application' }); }
});

router.get('/my', auth, async (req: Request, res: Response) => {
  try {
    const applications = await appService.getApplicationsByApplicant(req.user!.id);
    res.json({ success: true, applications });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to load applications' }); }
});

router.get('/gig/:gigId', auth, async (req: Request, res: Response) => {
  try {
    const applicants = await appService.getApplicationsForGig(param(req.params.gigId));
    res.json({ success: true, applicants });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to load applicants' }); }
});

router.patch('/:id/accept', auth, async (req: Request, res: Response) => {
  try {
    const application = await appService.getApplicationById(param(req.params.id));
    if (application.status === 'accepted') { res.status(400).json({ success: false, message: 'Already accepted' }); return; }
    const gig = await gigService.getGigById(application.gig_id);
    if (!gig || gig.created_by !== req.user!.id) { res.status(403).json({ success: false, message: 'Not authorized' }); return; }
    await appService.updateApplicationStatus(param(req.params.id), 'accepted');
    await gigService.updateGig(application.gig_id, { assigned_to: application.applicant_id, status: 'in_progress' });
    await notifService.createNotification(application.applicant_id, 'Application Accepted', 'Your application was accepted');
    res.json({ success: true, message: 'Application accepted' });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to accept application' }); }
});

router.patch('/:id/reject', auth, async (req: Request, res: Response) => {
  try {
    const application = await appService.getApplicationById(param(req.params.id));
    const gig = await gigService.getGigById(application.gig_id);
    if (!gig || gig.created_by !== req.user!.id) { res.status(403).json({ success: false, message: 'Not authorized' }); return; }
    await appService.updateApplicationStatus(param(req.params.id), 'rejected');
    await notifService.createNotification(application.applicant_id, 'Application Rejected', 'Your application was rejected');
    res.json({ success: true, message: 'Application rejected' });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to reject application' }); }
});

export default router;
