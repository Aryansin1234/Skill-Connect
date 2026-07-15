const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const supabase = require('../db/supabase');

/* CREATE TEAM */
router.post('/', auth, async (req, res) => {

    try {

        const {
            name,
            description,
            max_members
        } = req.body;

        if (!name?.trim()) {

            return res.status(400).json({
                success: false,
                message: 'Team name is required'
            });

        }

        if (!description?.trim()) {

            return res.status(400).json({
                success: false,
                message: 'Team description is required'
            });

        }

        if (
            !max_members ||
            isNaN(Number(max_members)) ||
            Number(max_members) < 2
        ) {

            return res.status(400).json({
                success: false,
                message: 'Max members must be at least 2'
            });

        }

        const { data, error } =
            await supabase
                .from('teams')
                .insert([{
                    created_by: req.user.id,
                    name: name.trim(),
                    description: description.trim(),
                    max_members: Number(max_members)
                }])
                .select()
                .single();

        if (error)
            throw error;

        res.status(201).json({
            success: true,
            team: data
        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({
            success: false,
            message: 'Failed to create team'
        });

    }

});

/* GET ALL TEAMS */
router.get('/', async (req, res) => {

    try {

        const { data, error } =
            await supabase
                .from('teams')
                .select('*')
                .order('created_at', {
                    ascending: false
                });

        if (error)
            throw error;

        res.json({
            success: true,
            teams: data
        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({
            success: false,
            message: 'Failed to load teams'
        });

    }

});

/* MY TEAMS */
router.get('/my', auth, async (req, res) => {

    try {

        const { data, error } =
            await supabase
                .from('teams')
                .select('*')
                .eq(
                    'created_by',
                    req.user.id
                )
                .order('created_at', {
                    ascending: false
                });

        if (error)
            throw error;

        res.json({
            success: true,
            teams: data
        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({
            success: false,
            message: 'Failed to load your teams'
        });

    }

});

module.exports = router;