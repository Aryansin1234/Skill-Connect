const express = require('express');

const router = express.Router();

const supabase =
    require('../db/supabase');

const auth =
    require('../middleware/auth');

router.get(
    '/test',
    (req, res) => {

        res.json({
            success: true,
            message: 'reviews working'
        });

    }
);

router.get(
    '/my',
    auth,
    async (req, res) => {

        try {

            const {
                data,
                error
            } = await supabase
                .from('reviews')
                .select(`
                    *,
                    profiles!reviews_reviewer_id_fkey(
                        full_name,
                        username
                    )
                `)
                .eq(
                    'reviewee_id',
                    req.user.id
                );

            if (error)
                throw error;

            const avg =
                data.length
                    ?
                    Number(
                        (
                            data.reduce(
                                (a, b) =>
                                    a + b.rating,
                                0
                            ) / data.length
                        ).toFixed(1)
                    )
                    :
                    0;

            res.json({

                success: true,

                average: avg,

                total: data.length,

                reviews: data

            });

        }
        catch (err) {

            console.error(err);

            res.status(500).json({

                success: false,

                message:
                    'Failed to load reviews'

            });

        }

    }
);

router.post(
    '/add',
    auth,
    async (req, res) => {

        try {

            const {
                gig_id,
                rating,
                comment
            } = req.body;

            if (
                !rating ||
                Number(rating) < 1 ||
                Number(rating) > 5
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        'Rating must be between 1 and 5'

                });

            }

            if (
                comment &&
                comment.length > 500
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        'Review comment cannot exceed 500 characters'

                });

            }

            const {
                data: gig,
                error: gigError

            } = await supabase
                .from('gigs')
                .select('*')
                .eq('id', gig_id)
                .single();

            if (gigError)
                throw gigError;

            if (
                gig.status !==
                'completed'
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        'Reviews can only be submitted after gig completion'

                });

            }

            if (
                !gig.assigned_to
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        'No assigned user found for this gig'

                });

            }

            /* ONLY GIG OWNER CAN REVIEW */

            if (
                gig.created_by !==
                req.user.id
            ) {

                return res.status(403).json({

                    success: false,

                    message:
                        'Only the gig owner can submit a review'

                });

            }

            /* PREVENT SELF REVIEW */

            if (
                req.user.id ===
                gig.assigned_to
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        'You cannot review yourself'

                });

            }

            const {
                data: existing
            } = await supabase
                .from('reviews')
                .select('id')
                .eq(
                    'gig_id',
                    gig_id
                )
                .eq(
                    'reviewer_id',
                    req.user.id
                )
                .maybeSingle();

            if (existing) {

                return res.status(400).json({

                    success: false,

                    message:
                        'Review already submitted'

                });

            }

            const {
                data,
                error
            } = await supabase
                .from('reviews')
                .insert([
                    {
                        gig_id,

                        reviewer_id:
                            req.user.id,

                        reviewee_id:
                            gig.assigned_to,

                        rating:
                            Number(rating),

                        comment:
                            comment?.trim() || ''
                    }
                ])
                .select();

            if (error)
                throw error;

            await supabase
                .from('notifications')
                .insert([{

                    user_id:
                        gig.assigned_to,

                    title:
                        'New Review',

                    message:
                        'You received a new review'

                }]);

            res.json({

                success: true,

                review: data[0]

            });

        }
        catch (err) {

            console.error(err);

            res.status(500).json({

                success: false,

                message:
                    'Failed to submit review'

            });

        }

    }
);

module.exports = router;