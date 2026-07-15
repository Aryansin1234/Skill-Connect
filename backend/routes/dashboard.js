const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const supabase = require('../db/supabase');

router.get('/', auth, async (req, res) => {

    try {

        const userId = req.user.id;

        const [
            profileResult,
            skillsResult,
            gigsResult,
            applicationsResult,
            reviewsResult
        ] = await Promise.all([

            supabase
                .from('profiles')
                .select('*')
                .eq('user_id', userId)
                .maybeSingle(),

            supabase
                .from('user_skills')
                .select('*')
                .eq('user_id', userId),

            supabase
                .from('gigs')
                .select('*')
                .eq('created_by', userId),

            supabase
                .from('applications')
                .select('*')
                .eq('applicant_id', userId),

            supabase
                .from('reviews')
                .select('*')
                .eq('reviewee_id', userId)

        ]);

        if (
            profileResult.error ||
            skillsResult.error ||
            gigsResult.error ||
            applicationsResult.error ||
            reviewsResult.error
        ) {

            throw new Error(

                profileResult.error?.message ||

                skillsResult.error?.message ||

                gigsResult.error?.message ||

                applicationsResult.error?.message ||

                reviewsResult.error?.message

            );

        }

        const reviews =
            reviewsResult.data || [];

        const averageRating =
            reviews.length
                ?
                Number(
                    (
                        reviews.reduce(
                            (sum, review) =>
                                sum + review.rating,
                            0
                        ) / reviews.length
                    ).toFixed(1)
                )
                :
                0;

        res.json({

            success: true,

            dashboard: {

                profile:
                    profileResult.data || null,

                skills:
                    skillsResult.data || [],

                postedGigs:
                    gigsResult.data || [],

                applications:
                    applicationsResult.data || [],

                stats: {

                    totalSkills:
                        skillsResult.data?.length || 0,

                    totalPostedGigs:
                        gigsResult.data?.length || 0,

                    totalApplications:
                        applicationsResult.data?.length || 0,

                    completedGigs:

                        gigsResult.data?.filter(
                            g =>
                                g.status ===
                                'completed'
                        ).length || 0,

                    averageRating

                }

            }

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to load dashboard'

        });

    }

});



module.exports = router;