import { param } from '../types';
import { Router, Request, Response } from 'express';
import auth from '../middleware/auth';
import * as gigService from '../services/gig.service';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  try {
    const gigs = await gigService.getAllGigs();
    res.json({ success: true, gigs });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to load gigs' }); }
});

router.post('/', auth, async (req: Request, res: Response) => {
  try {
    const { title, description, budget, location_type, deadline, skill_id } = req.body;
    if (!title?.trim()) { res.status(400).json({ success: false, message: 'Title is required' }); return; }
    if (!budget) { res.status(400).json({ success: false, message: 'Budget is required' }); return; }
    if (!skill_id) { res.status(400).json({ success: false, message: 'Please select a skill' }); return; }
    if (Number(budget) <= 0) { res.status(400).json({ success: false, message: 'Budget must be greater than 0' }); return; }
    const gig = await gigService.createGig(req.user!.id, { title, description, budget, location_type, deadline, skill_id });
    res.status(201).json({ success: true, gig });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to create gig' }); }
});

router.get('/my/list', auth, async (req: Request, res: Response) => {
  try {
    const gigs = await gigService.getGigsByUser(req.user!.id);
    res.json({ success: true, gigs });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to load your gigs' }); }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const gig = await gigService.getGigById(param(req.params.id));
    if (!gig) { res.status(404).json({ success: false, message: 'Gig not found' }); return; }
    res.json({ success: true, gig });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to load gig' }); }
});

router.patch('/:id/complete', auth, async (req: Request, res: Response) => {
  try {
    const gig = await gigService.getGigById(param(req.params.id));
    if (!gig) { res.status(404).json({ success: false, message: 'Gig not found' }); return; }
    if (gig.created_by !== req.user!.id) { res.status(403).json({ success: false, message: 'Not authorized' }); return; }
    if (gig.status === 'completed') { res.status(400).json({ success: false, message: 'Gig already completed' }); return; }
    const updated = await gigService.updateGig(param(req.params.id), { status: 'completed' });
    res.json({ success: true, gig: updated });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to complete gig' }); }
});

router.patch('/:id/edit', auth, async (req: Request, res: Response) => {
  try {
    const gig = await gigService.getGigById(param(req.params.id));
    if (!gig) { res.status(404).json({ success: false, message: 'Gig not found' }); return; }
    if (gig.created_by !== req.user!.id) { res.status(403).json({ success: false, message: 'Not your gig' }); return; }
    if (gig.status === 'completed') { res.status(400).json({ success: false, message: 'Completed gigs cannot be edited' }); return; }
    const { title, description, budget, deadline, location_type, skill_id } = req.body;
    const updateData: Record<string, unknown> = {};
    if (title?.trim()) updateData.title = title.trim();
    if (description?.trim()) updateData.description = description.trim();
    if (budget !== undefined && Number(budget) > 0) updateData.budget = Number(budget);
    if (deadline) updateData.deadline = deadline;
    if (location_type) updateData.location_type = location_type;
    if (skill_id) updateData.skill_id = skill_id;
    const updated = await gigService.updateGig(param(req.params.id), updateData as any);
    res.json({ success: true, gig: updated });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to update gig' }); }
});

router.delete('/:id', auth, async (req: Request, res: Response) => {
  try {
    const gig = await gigService.getGigById(param(req.params.id));
    if (!gig) { res.status(404).json({ success: false, message: 'Gig not found' }); return; }
    if (gig.created_by !== req.user!.id) { res.status(403).json({ success: false, message: 'Not your gig' }); return; }
    if (gig.status !== 'open') { res.status(400).json({ success: false, message: 'Only open gigs can be deleted' }); return; }
    await gigService.deleteGig(param(req.params.id));
    res.json({ success: true, message: 'Gig deleted successfully' });
  } catch (err) { console.error(err); res.status(500).json({ success: false, message: 'Failed to delete gig' }); }
});

export default router;
