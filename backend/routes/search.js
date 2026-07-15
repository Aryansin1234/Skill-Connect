const express = require('express');
const router = express.Router();

const supabase = require('../db/supabase');

router.get('/users', async (req, res) => {

    try {

        const query = req.query.q;

        if (!query?.trim()) {

            return res.status(400).json({

                success: false,

                message:
                    'Search query required'

            });

        }

        const { data, error } =
            await supabase
                .from('profiles')
                .select(`
                    user_id,
                    username,
                    full_name,
                    profession,
                    college,
                    branch
                `)
                .or(
                    `full_name.ilike.%${query}%,username.ilike.%${query}%`
                )
                .limit(20);

        if (error)
            throw error;

        res.json({

            success: true,

            users: data

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to search users'

        });

    }

});

router.get('/gigs', async (req, res) => {

    try {

        const query = req.query.q;
        if(
    !query?.trim()
){

    return res.status(400).json({

        success:false,

        message:
            'Search query required'

    });

}

        const { data, error } =
            await supabase
                .from('gigs')
                .select('*')
                .ilike(
                    'title',
                    `%${query}%`
                    
                )
                .limit(20);
                

        if (error) throw error;

        res.json({
            success: true,
            gigs: data
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: 'Search failed'
        });

    }

});

router.get('/teams', async (req, res) => {

    try {

        const query = req.query.q;
if(
    !query?.trim()
){

    return res.status(400).json({

        success:false,

        message:
            'Search query required'

    });

}
        const { data, error } =
            await supabase
                .from('teams')
                .select('*')
                .ilike(
                    'name',
                    `%${query}%`
                )
                .limit(20);

        if (error) throw error;

        res.json({
            success: true,
            teams: data
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: 'Search failed'
        });

    }

});

router.get('/internships', async (req, res) => {

    try {

        const query = req.query.q;
if(
    !query?.trim()
){

    return res.status(400).json({

        success:false,

        message:
            'Search query required'

    });

}
        const { data, error } =
            await supabase
                .from('internships')
                .select('*')
                .ilike(
                    'title',
                    `%${query}%`
                )
                .limit(20);

        if (error) throw error;

        res.json({
            success: true,
            internships: data
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: 'Search failed'
        });

    }

});

module.exports = router;