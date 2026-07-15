const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const supabase = require('../db/supabase');

/* ── admin role check helper ─────────────────────────────── */
async function requireAdmin(req, res) {

    const { data: profile, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('user_id', req.user.id)
        .maybeSingle();

    if (error) throw error;

    if (!profile || profile.role !== 'admin') {
        res.status(403).json({ success: false, message: 'Admin access required' });
        return false;
    }

    return true;

}

/* ── GET /stats ──────────────────────────────────────────── */
router.get('/stats', auth, async (req, res) => {

    try {

        if (!await requireAdmin(req, res)) return;

        const [
            profiles,
            gigs,
            applications,
            teams,
            internships,
            completedGigs,
            pendingApps,
            acceptedApps
        ] = await Promise.all([

            supabase.from('profiles').select('*', { count: 'exact', head: true }),
            supabase.from('gigs').select('*', { count: 'exact', head: true }),
            supabase.from('applications').select('*', { count: 'exact', head: true }),
            supabase.from('teams').select('*', { count: 'exact', head: true }),
            supabase.from('internships').select('*', { count: 'exact', head: true }),
            supabase.from('gigs').select('*', { count: 'exact', head: true }).eq('status', 'completed'),
            supabase.from('applications').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
            supabase.from('applications').select('bid_amount').eq('status', 'accepted')

        ]);

        const totalPayout = (acceptedApps.data || [])
            .reduce((sum, a) => sum + (Number(a.bid_amount) || 0), 0);

        const { data: allGigs } = await supabase.from('gigs').select('budget, skill_id');
        const avgBudget = allGigs?.length
            ? Math.round(allGigs.reduce((s, g) => s + (Number(g.budget) || 0), 0) / allGigs.length)
            : 0;

        const { data: appSkills } = await supabase
            .from('applications')
            .select('gigs(skill_id, skills(name))');

        const skillCounts = {};
        (appSkills || []).forEach(a => {
            const name = a.gigs?.skills?.name;
            if (name) skillCounts[name] = (skillCounts[name] || 0) + 1;
        });
        const topSkill = Object.entries(skillCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';

        res.json({
            success: true,
            stats: {
                totalUsers: profiles.count || 0,
                totalGigs: gigs.count || 0,
                totalApplications: applications.count || 0,
                totalTeams: teams.count || 0,
                totalInternships: internships.count || 0,
                completedGigs: completedGigs.count || 0,
                pendingApplications: pendingApps.count || 0,
                totalPayout,
                avgBudget,
                topSkill
            }
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Failed to load admin stats' });
    }

});

/* ── GET /applications ───────────────────────────────────── */
router.get('/applications', auth, async (req, res) => {

    try {

        if (!await requireAdmin(req, res)) return;

        const { data, error } = await supabase
            .from('applications')
            .select('*')
            .order('applied_at', { ascending: false });

        if (error) throw error;

        for (const app of data || []) {

            const { data: gig } = await supabase
                .from('gigs')
                .select('title, budget')
                .eq('id', app.gig_id)
                .maybeSingle();

            const { data: profile } = await supabase
                .from('profiles')
                .select('full_name, username')
                .eq('user_id', app.applicant_id)
                .maybeSingle();

            app.gig_title = gig?.title || '—';
            app.gig_budget = gig?.budget || 0;
            app.applicant_name = profile?.full_name || profile?.username || app.applicant_id;

        }

        res.json({ success: true, applications: data });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Failed to load applications' });
    }

});

/* ── GET /assignments ────────────────────────────────────── */
router.get('/assignments', auth, async (req, res) => {

    try {

        if (!await requireAdmin(req, res)) return;

        const { data, error } = await supabase
            .from('gigs')
            .select('*')
            .in('status', ['in_progress', 'completed'])
            .order('created_at', { ascending: false });

        if (error) throw error;

        for (const gig of data || []) {

            if (gig.assigned_to) {
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('full_name, username')
                    .eq('user_id', gig.assigned_to)
                    .maybeSingle();

                gig.assignee_name = profile?.full_name || profile?.username || gig.assigned_to;
            } else {
                gig.assignee_name = '—';
            }

            const { data: owner } = await supabase
                .from('profiles')
                .select('full_name, username')
                .eq('user_id', gig.created_by)
                .maybeSingle();

            gig.owner_name = owner?.full_name || owner?.username || gig.created_by;

        }

        res.json({ success: true, assignments: data });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Failed to load assignments' });
    }

});

/* ── GET /payments ───────────────────────────────────────── */
router.get('/payments', auth, async (req, res) => {

    try {

        if (!await requireAdmin(req, res)) return;

        const { data: completedGigs, error } = await supabase
            .from('gigs')
            .select('*')
            .eq('status', 'completed')
            .order('created_at', { ascending: false });

        if (error) throw error;

        const result = [];

        for (const gig of completedGigs || []) {

            const { data: acceptedApp } = await supabase
                .from('applications')
                .select('bid_amount, applicant_id')
                .eq('gig_id', gig.id)
                .eq('status', 'accepted')
                .maybeSingle();

            let workerName = '—';
            if (acceptedApp?.applicant_id) {
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('full_name, username')
                    .eq('user_id', acceptedApp.applicant_id)
                    .maybeSingle();
                workerName = profile?.full_name || profile?.username || acceptedApp.applicant_id;
            }

            result.push({
                gig_id: gig.id,
                gig_title: gig.title,
                worker_name: workerName,
                amount: acceptedApp?.bid_amount || gig.budget,
                status: 'paid'
            });

        }

        res.json({ success: true, payments: result });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Failed to load payments' });
    }

});

/* ── GET /users ──────────────────────────────────────────── */
router.get('/users', auth, async (req, res) => {

    try {

        if (!await requireAdmin(req, res)) return;

        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .order('full_name');

        if (error) throw error;

        res.json({ success: true, users: data });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Failed to load users' });
    }

});

module.exports = router;
