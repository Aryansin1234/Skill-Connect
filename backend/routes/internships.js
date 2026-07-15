const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const supabase = require('../db/supabase');

/* CREATE INTERNSHIP */
router.post('/', auth, async (req, res) => {

    try {

        const {
            company_name,
            title,
            description,
            stipend,
            duration,
            location,
            apply_link
        } = req.body;

        if (
            !company_name?.trim() ||
            !title?.trim()
        ) {

            return res.status(400).json({

                success: false,

                message:
                    'Company name and title are required'

            });

        }

        if (
            stipend &&
            Number(stipend) < 0
        ) {

            return res.status(400).json({

                success: false,

                message:
                    'Stipend cannot be negative'

            });

        }

        const {
            data,
            error
        } = await supabase
            .from('internships')
            .insert([{

                company_name:
                    company_name.trim(),

                title:
                    title.trim(),

                description:
                    description?.trim() || '',

                stipend,

                duration:
                    duration?.trim() || '',

                location:
                    location?.trim() || '',

                apply_link:
                    apply_link?.trim() || '',

                posted_by:
                    req.user.id

            }])
            .select()
            .single();

        if (error)
            throw error;

        res.status(201).json({

            success: true,

            internship: data

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to create internship'

        });

    }

});

router.get('/', async (req, res) => {

    try {

        const {
            data,
            error
        } = await supabase
            .from('internships')
            .select('*')
            .order(
                'created_at',
                {
                    ascending: false
                }
            );

        if (error)
            throw error;

        res.json({

            success: true,

            internships: data

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to load internships'

        });

    }

});

router.post('/apply', auth, async (req, res) => {

    try {

        const {
            internship_id,
            cover_letter
        } = req.body;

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
            .select('*')
            .eq(
                'id',
                internship_id
            )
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

        if (
            internship.posted_by ===
            req.user.id
        ) {

            return res.status(400).json({

                success: false,

                message:
                    'Cannot apply to your own internship'

            });

        }

        const {
            data: existing
        } = await supabase
            .from('internship_applications')
            .select('id')
            .eq(
                'internship_id',
                internship_id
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
                    'Already applied'

            });

        }

        const {
            data,
            error
        } = await supabase
            .from('internship_applications')
            .insert([{

                internship_id,

                applicant_id:
                    req.user.id,

                cover_letter:
                    cover_letter?.trim() || ''

            }])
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
                'Failed to submit application'

        });

    }

});

module.exports = router;