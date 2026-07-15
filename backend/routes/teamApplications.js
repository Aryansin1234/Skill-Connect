const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const supabase = require('../db/supabase');


/* APPLY TO TEAM */
router.post('/apply', auth, async (req, res) => {

    try {

        const {
            team_id,
            message
        } = req.body;

        if (!team_id) {

            return res.status(400).json({

                success: false,

                message:
                    'team_id is required'

            });

        }

        const {
            data: existing
        } = await supabase
            .from('team_applications')
            .select('id')
            .eq(
                'team_id',
                team_id
            )
            .eq(
                'applicant_id',
                req.user.id
            )
            .maybeSingle();

        if (existing) {

            return res.status(400).json({

                success: false,

                message:
                    'You have already applied to this team'

            });

        }

        const {
            data,
            error
        } = await supabase
            .from('team_applications')
            .insert([
                {
                    team_id,
                    applicant_id:
                        req.user.id,
                    message
                }
            ])
            .select()
            .single();

        if (error)
            throw error;

        res.status(201).json({

            success: true,

            application: data

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to apply to team'

        });

    }

});


/* TEAM APPLICATIONS */
router.get('/team/:id', auth, async (req, res) => {

    try {

        const {
            data: team,
            error: teamError
        } = await supabase
            .from('teams')
            .select('created_by')
            .eq(
                'id',
                req.params.id
            )
            .single();

        if (teamError)
            throw teamError;

        if (
            team.created_by !==
            req.user.id
        ) {

            return res.status(403).json({

                success: false,

                message:
                    'Not authorized to view these applications'

            });

        }

        const {
            data,
            error
        } = await supabase
            .from('team_applications')
            .select(`
                *,
                profiles!team_applications_applicant_id_fkey(
                    full_name,
                    username,
                    college,
                    branch
                )
            `)
            .eq(
                'team_id',
                req.params.id
            );

        if (error)
            throw error;

        res.json({

            success: true,

            applications: data

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to load team applications'

        });

    }

});


/* ACCEPT TEAM APPLICATION */
router.patch('/:id/accept', auth, async (req, res) => {

    try {

        const {
            data: application,
            error: applicationError
        } = await supabase
            .from('team_applications')
            .select('*')
            .eq(
                'id',
                req.params.id
            )
            .single();

        if (applicationError)
            throw applicationError;

        const {
            data: team,
            error: teamError
        } = await supabase
            .from('teams')
            .select('created_by')
            .eq(
                'id',
                application.team_id
            )
            .single();

        if (teamError)
            throw teamError;

        if (
            team.created_by !==
            req.user.id
        ) {

            return res.status(403).json({

                success: false,

                message:
                    'Not authorized to manage this team'

            });

        }

        const {
            data: existingMember
        } = await supabase
            .from('team_members')
            .select('id')
            .eq(
                'team_id',
                application.team_id
            )
            .eq(
                'user_id',
                application.applicant_id
            )
            .maybeSingle();

        if (existingMember) {

            return res.status(400).json({

                success: false,

                message:
                    'User is already a team member'

            });

        }

        await supabase
            .from('team_applications')
            .update({
                status:
                    'accepted'
            })
            .eq(
                'id',
                req.params.id
            );

        await supabase
            .from('team_members')
            .insert([
                {
                    team_id:
                        application.team_id,

                    user_id:
                        application.applicant_id,

                    role:
                        'Member'
                }
            ]);

        await supabase
            .from('notifications')
            .insert([
                {

                    user_id:
                        application.applicant_id,

                    title:
                        'Team Application Accepted',

                    message:
                        'Your team application was accepted'

                }
            ]);

        res.json({

            success: true,

            message:
                'Team application accepted'

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to accept team application'

        });

    }

});

module.exports = router;