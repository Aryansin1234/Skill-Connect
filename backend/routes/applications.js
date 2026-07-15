const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const supabase = require('../db/supabase');


/* APPLY TO GIG */
router.post('/apply', auth, async (req, res) => {

    try {

        const {
            gig_id,
            proposal,
            bid_amount
        } = req.body;

        if (!gig_id) {

            return res.status(400).json({

                success: false,

                message: 'gig_id is required'

            });

        }

        const {
            data: gigInfo
        } = await supabase
            .from('gigs')
            .select('created_by')
            .eq('id', gig_id)
            .single();

        if (
            gigInfo &&
            gigInfo.created_by === req.user.id
        ) {

            return res.status(400).json({

                success: false,

                message:
                    'You cannot apply to your own gig'

            });

        }

        const {
            data: existing
        } = await supabase
            .from('applications')
            .select('id')
            .eq(
                'gig_id',
                gig_id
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
                    'You have already applied to this gig'

            });

        }

        const {
            data,
            error
        } = await supabase
            .from('applications')
            .insert([
                {
                    gig_id,
                    applicant_id:
                        req.user.id,
                    proposal,
                    bid_amount
                }
            ])
            .select()
            .single();

        if (error)
            throw error;

        const {
            data: gig
        } = await supabase
            .from('gigs')
            .select(
                'created_by,title'
            )
            .eq(
                'id',
                gig_id
            )
            .single();

        if (gig) {

            await supabase
                .from('notifications')
                .insert([
                    {

                        user_id:
                            gig.created_by,

                        message:
                            `${req.user.email} applied to "${gig.title}"`

                    }
                ]);

        }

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
                'Failed to submit application'

        });

    }

});


/* MY APPLICATIONS */
router.get('/my', auth, async (req, res) => {

    try {

        const {
            data,
            error
        } = await supabase
            .from('applications')
            .select('*')
            .eq(
                'applicant_id',
                req.user.id
            )
            .order(
                'applied_at',
                {
                    ascending: false
                }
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
                'Failed to load applications'

        });

    }

});


/* APPLICATIONS FOR A GIG */
/* APPLICATIONS FOR A GIG */
router.get('/gig/:gigId', auth, async (req, res) => {

    try {

        const {
            data: applications,
            error
        } = await supabase
            .from('applications')
            .select('*')
            .eq(
                'gig_id',
                req.params.gigId
            );

        if (error)
            throw error;

        for (const app of applications || []) {

            const {
                data: profile
            } = await supabase
                .from('profiles')
                .select(`
                    full_name,
                    username,
                    profession,
                    resume_url
                `)
                .eq(
                    'user_id',
                    app.applicant_id
                )
                .maybeSingle();

            app.profile = profile || null;

        }

        res.json({

            success: true,

            applicants: applications

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to load applicants'

        });

    }

});


/* ACCEPT APPLICATION */
router.patch('/:id/accept', auth, async (req, res) => {

    try {

        const applicationId =
            req.params.id;

        const {
            data: application,
            error: appError
        } = await supabase
            .from('applications')
            .select('*')
            .eq(
                'id',
                applicationId
            )
            .single();

        if (appError)
            throw appError;

        if (
            application.status ===
            'accepted'
        ) {

            return res.status(400).json({

                success: false,

                message:
                    'Application already accepted'

            });

        }

        const {
            data: gig,
            error: gigError
        } = await supabase
            .from('gigs')
            .select('created_by')
            .eq(
                'id',
                application.gig_id
            )
            .single();

        if (gigError)
            throw gigError;

        if (
            gig.created_by !==
            req.user.id
        ) {

            return res.status(403).json({

                success: false,

                message:
                    'Not authorized to accept applications for this gig'

            });

        }

        const {
            error: updateError
        } = await supabase
            .from('applications')
            .update({
                status: 'accepted'
            })
            .eq(
                'id',
                applicationId
            );

        if (updateError)
            throw updateError;

        const {
            error: gigUpdateError
        } = await supabase
            .from('gigs')
            .update({

                assigned_to:
                    application.applicant_id,

                status:
                    'in_progress'

            })
            .eq(
                'id',
                application.gig_id
            );

        if (gigUpdateError)
            throw gigUpdateError;

        await supabase
            .from('notifications')
            .insert([{
                user_id:
                    application.applicant_id,

                title:
                    'Application Accepted',

                message:
                    'Your application was accepted'
            }]);

        res.json({

            success: true,

            message:
                'Application accepted'

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to accept application'

        });

    }

});


/* REJECT APPLICATION */
router.patch('/:id/reject', auth, async (req, res) => {

    try {

        const {
            data: application,
            error: applicationError
        } = await supabase
            .from('applications')
            .select('*')
            .eq(
                'id',
                req.params.id
            )
            .single();

        if (applicationError)
            throw applicationError;

        const {
            data: gig,
            error: gigError
        } = await supabase
            .from('gigs')
            .select('created_by')
            .eq(
                'id',
                application.gig_id
            )
            .single();

        if (gigError)
            throw gigError;

        if (
            gig.created_by !==
            req.user.id
        ) {

            return res.status(403).json({

                success: false,

                message:
                    'Not authorized to reject applications for this gig'

            });

        }

        const {
            error: rejectError
        } = await supabase
            .from('applications')
            .update({
                status:
                    'rejected'
            })
            .eq(
                'id',
                req.params.id
            );

        if (rejectError)
            throw rejectError;

        await supabase
            .from('notifications')
            .insert([{

                user_id:
                    application.applicant_id,

                title:
                    'Application Rejected',

                message:
                    'Your application was rejected'

            }]);

        res.json({

            success: true,

            message:
                'Application rejected'

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to reject application'

        });

    }

});

module.exports = router;