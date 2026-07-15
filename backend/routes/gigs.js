const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const supabase = require('../db/supabase');

router.post('/', auth, async (req, res) => {

    try {

        const {
            title,
            description,
            budget,
            location_type,
            deadline,
            skill_id
        } = req.body;
        if (
            !title?.trim()
        ) {

            return res.status(400).json({

                success: false,

                message:
                    'Title is required'

            });

        }

        if (
            !budget
        ) {

            return res.status(400).json({

                success: false,

                message:
                    'Budget is required'

            });

        }

        if (
            !skill_id
        ) {

            return res.status(400).json({

                success: false,

                message:
                    'Please select a skill'

            });

        }

        if (
            Number(budget) <= 0
        ) {

            return res.status(400).json({

                success: false,

                message:
                    'Budget must be greater than 0'

            });

        }
        const { data, error } =
            await supabase
                .from('gigs')
                .insert([{
                    title,
                    description,
                    budget,
                    location_type,
                    deadline,
                    skill_id,
                    created_by: req.user.id
                }])
                .select()
                .single();

        if (error) throw error;

        res.status(201).json({
            success: true,
            gig: data
        });

    } catch (err) {

    console.error(err);

    res.status(500).json({

        success:false,

        message:
            'Failed to create gig'

    });

}

});

router.get('/', async (req, res) => {

    try {

        const { data, error } =
    await supabase
        .from('gigs')
        .select('*')
        .order('created_at', {
            ascending: false
        });

if (error) throw error;

const {
    data: skills,
    error: skillsError
} = await supabase
    .from('skills')
    .select('*');

if (skillsError) throw skillsError;

const skillMap = {};

skills.forEach(skill => {

    skillMap[skill.id] =
        skill.name;

});

data.forEach(gig => {

    gig.skill_name =
        skillMap[gig.skill_id] || '';

});

        res.json({
            success: true,
            gigs: data
        });

    } catch (err) {

    console.error(err);

    res.status(500).json({

        success:false,

        message:
            'Failed to load gigs'

    });

}

});

router.get('/my/list',
    auth,
    async (req, res) => {

        try {

            const {
                data,
                error
            } = await supabase
                .from('gigs')
                .select('*')
                .eq(
                    'created_by',
                    req.user.id
                )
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

                gigs: data

            });

        }
        catch (err) {

            res.status(500).json({

                success: false,

                message:
    'Failed to load your gigs'

            });

        }

    }
);

router.get('/:id', async (req, res) => {

    try {

        const { data, error } =
            await supabase
                .from('gigs')
                .select('*')
                .eq('id', req.params.id)
                .maybeSingle();

        if (error)
            throw error;

        if (!data) {

            return res.status(404).json({

                success: false,

                message: 'Gig not found'

            });

        }

        res.json({

            success: true,

            gig: data

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message: 'Failed to load gig'

        });

    }

});


router.patch('/:id/complete', auth, async (req, res) => {

    try {

        const gigId = req.params.id;

        const {
            data: gig,
            error: gigError
        } = await supabase
            .from('gigs')
            .select('*')
            .eq('id', gigId)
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
                    'Not authorized to complete this gig'

            });

        }

        if (
            gig.status === 'completed'
        ) {

            return res.status(400).json({

                success: false,

                message:
                    'Gig already completed'

            });

        }

        const {
            data,
            error
        } = await supabase
            .from('gigs')
            .update({
                status: 'completed'
            })
            .eq('id', gigId)
            .select()
            .single();

        if (error)
            throw error;

        res.json({

            success: true,

            gig: data

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to complete gig'

        });

    }

});

router.delete('/:id', auth, async (req, res) => {

    try {

        const gigId =
            req.params.id;

        const {
            data: gig,
            error: gigError
        } = await supabase
            .from('gigs')
            .select('*')
            .eq('id', gigId)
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
                    'Not your gig'
            });

        }
        if (
            gig.status ===
            'completed'
        ) {

            return res.status(400).json({

                success: false,

                message:
                    'Completed gigs cannot be edited'

            });

        }

        if (
            gig.status !== 'open'
        ) {

            return res.status(400).json({
                success: false,
                message:
                    'Only open gigs can be deleted'
            });

        }

        const { error } =
            await supabase
                .from('gigs')
                .delete()
                .eq('id', gigId);

        if (error)
            throw error;

        res.json({

            success: true,

            message:
                'Gig deleted successfully'

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
    'Failed to delete gig'

        });

    }

});

router.patch('/:id/edit', auth, async (req, res) => {

    try {

        const gigId =
            req.params.id;

        const {
            title,
            description,
            budget,
            deadline,
            location_type,
            skill_id
        } = req.body;

        const {
            data: gig,
            error: gigError
        } = await supabase
            .from('gigs')
            .select('*')
            .eq('id', gigId)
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
                    'Not your gig'

            });

        }

        if (
            gig.status ===
            'completed'
        ) {

            return res.status(400).json({

                success: false,

                message:
                    'Completed gigs cannot be edited'

            });

        }

        const updateData = {};

        if (title?.trim())
            updateData.title = title.trim();

        if (description?.trim())
            updateData.description = description.trim();

        if (
            budget !== undefined &&
            Number(budget) > 0
        ) {

            updateData.budget =
                Number(budget);

        }

        if (deadline)
            updateData.deadline =
                deadline;

        if (location_type)
            updateData.location_type =
                location_type;

        if (skill_id)
            updateData.skill_id =
                skill_id;

        const {
            data,
            error
        } = await supabase
            .from('gigs')
            .update(updateData)
            .eq('id', gigId)
            .select()
            .single();

        if (error)
            throw error;

        res.json({

            success: true,

            gig: data

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to update gig'

        });

    }

});
module.exports = router;