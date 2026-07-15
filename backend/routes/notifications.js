const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const supabase = require('../db/supabase');


/* GET MY NOTIFICATIONS */
router.get('/', auth, async (req, res) => {

    try {

        const { data, error } =
            await supabase
                .from('notifications')
                .select('*')
                .eq(
                    'user_id',
                    req.user.id
                )
                .order(
                    'created_at',
                    {
                        ascending: false
                    }
                )
                .limit(100);

        if (error)
            throw error;

        res.json({

            success: true,

            notifications: data

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to load notifications'

        });

    }

});


/* MARK AS READ */
router.patch('/:id/read', auth, async (req, res) => {

    try {

        const {
            data,
            error
        } = await supabase
            .from('notifications')
            .update({
                is_read: true
            })
            .eq(
                'id',
                req.params.id
            )
            .eq(
                'user_id',
                req.user.id
            )
            .select()
            .maybeSingle();

        if (error)
            throw error;

        if (!data) {

            return res.status(404).json({

                success: false,

                message:
                    'Notification not found'

            });

        }

        res.json({

            success: true,

            notification: data

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to update notification'

        });

    }

});

module.exports = router;