const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const supabase = require('../db/supabase');

/* SAVE GIG */
router.post('/gigs', auth, async (req, res) => {

    try {

        const { gig_id } = req.body;

        if (!gig_id) {

            return res.status(400).json({

                success: false,

                message: 'gig_id is required'

            });

        }

        const {
            data: gig,
            error: gigError
        } = await supabase
            .from('gigs')
            .select('id')
            .eq('id', gig_id)
            .maybeSingle();

        if (gigError)
            throw gigError;

        if (!gig) {

            return res.status(404).json({

                success: false,

                message: 'Gig not found'

            });

        }

        const { data: existing } =
            await supabase
                .from('saved_gigs')
                .select('id')
                .eq(
                    'user_id',
                    req.user.id
                )
                .eq(
                    'gig_id',
                    gig_id
                )
                .maybeSingle();

        if (existing) {

            return res.status(400).json({

                success: false,

                message:
                    'Gig already saved'

            });

        }

        const { data, error } =
            await supabase
                .from('saved_gigs')
                .insert([
                    {
                        user_id: req.user.id,
                        gig_id
                    }
                ])
                .select()
                .single();

        if (error)
            throw error;

        res.status(201).json({

            success: true,

            saved: data

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to save gig'

        });

    }

});

/* GET SAVED GIGS */
router.get('/gigs', auth, async (req, res) => {

    try {

        const { data, error } =
            await supabase
                .from('saved_gigs')
                .select(`
                    *,
                    gigs(*)
                `)
                .eq(
                    'user_id',
                    req.user.id
                );

        if (error)
            throw error;

        res.json({

            success: true,

            savedGigs: data

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to load saved gigs'

        });

    }

});

/* SAVE TEAM */
router.post('/teams', auth, async (req, res) => {

    try {

        const { team_id } = req.body;

        if (!team_id) {

            return res.status(400).json({

                success: false,

                message:
                    'team_id is required'

            });

        }

        const {
            data: team,
            error: teamError
        } = await supabase
            .from('teams')
            .select('id')
            .eq('id', team_id)
            .maybeSingle();

        if (teamError)
            throw teamError;

        if (!team) {

            return res.status(404).json({

                success: false,

                message:
                    'Team not found'

            });

        }

        const { data: existing } =
            await supabase
                .from('saved_teams')
                .select('id')
                .eq(
                    'user_id',
                    req.user.id
                )
                .eq(
                    'team_id',
                    team_id
                )
                .maybeSingle();

        if (existing) {

            return res.status(400).json({

                success: false,

                message:
                    'Team already saved'

            });

        }

        const { data, error } =
            await supabase
                .from('saved_teams')
                .insert([
                    {
                        user_id: req.user.id,
                        team_id
                    }
                ])
                .select()
                .single();

        if (error)
            throw error;

        res.status(201).json({

            success: true,

            saved: data

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to save team'

        });

    }

});

/* SAVE INTERNSHIP */
router.post('/internships', auth, async (req, res) => {

    try {

        const { internship_id } = req.body;

        if (!internship_id) {

            return res.status(400).json({

                success: false,

                message:
                    'internship_id is required'

            });

        }

        const {
            data: internship,
            error: internshipError
        } = await supabase
            .from('internships')
            .select('id')
            .eq('id', internship_id)
            .maybeSingle();

        if (internshipError)
            throw internshipError;

        if (!internship) {

            return res.status(404).json({

                success: false,

                message:
                    'Internship not found'

            });

        }

        const { data: existing } =
            await supabase
                .from('saved_internships')
                .select('id')
                .eq(
                    'user_id',
                    req.user.id
                )
                .eq(
                    'internship_id',
                    internship_id
                )
                .maybeSingle();

        if (existing) {

            return res.status(400).json({

                success: false,

                message:
                    'Internship already saved'

            });

        }

        const { data, error } =
            await supabase
                .from('saved_internships')
                .insert([
                    {
                        user_id: req.user.id,
                        internship_id
                    }
                ])
                .select()
                .single();

        if (error)
            throw error;

        res.status(201).json({

            success: true,

            saved: data

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to save internship'

        });

    }

});

/* REMOVE SAVED GIG */
router.delete(
    '/gigs/:id',
    auth,
    async (req, res) => {

        try {

            const { error } =
                await supabase
                    .from('saved_gigs')
                    .delete()
                    .eq(
                        'id',
                        req.params.id
                    )
                    .eq(
                        'user_id',
                        req.user.id
                    );

            if (error)
                throw error;

            res.json({

                success: true

            });

        }
        catch (err) {

            console.error(err);

            res.status(500).json({

                success: false,

                message:
                    'Failed to remove saved gig'

            });

        }

    }
);

module.exports = router;