const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const supabase = require('../db/supabase');


/* CREATE CONVERSATION */
router.post('/conversation', auth, async (req, res) => {

    try {

        const {
            participant_id
        } = req.body;

        if (!participant_id) {

            return res.status(400).json({

                success: false,

                message:
                    'participant_id is required'

            });

        }

        if (
            participant_id ===
            req.user.id
        ) {

            return res.status(400).json({

                success: false,

                message:
                    'Cannot create conversation with yourself'

            });

        }

        const {
            data: existing
        } = await supabase
            .from('conversations')
            .select('*')
            .contains(
                'participant_ids',
                [
                    req.user.id,
                    participant_id
                ]
            )
            .maybeSingle();

        if (existing) {

            return res.json({

                success: true,

                conversation:
                    existing

            });

        }

        const {
            data,
            error
        } = await supabase
            .from('conversations')
            .insert([
                {
                    participant_ids: [
                        req.user.id,
                        participant_id
                    ]
                }
            ])
            .select()
            .single();

        if (error)
            throw error;

        res.status(201).json({

            success: true,

            conversation: data

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to create conversation'

        });

    }

});


/* SEND MESSAGE */
router.post('/message', auth, async (req, res) => {

    try {

        const {
            conversation_id,
            content
        } = req.body;

        if (
            !conversation_id
        ) {

            return res.status(400).json({

                success: false,

                message:
                    'conversation_id is required'

            });

        }

        if (
            !content?.trim()
        ) {

            return res.status(400).json({

                success: false,

                message:
                    'Message content is required'

            });

        }

        const {
            data: conversation,
            error: conversationError
        } = await supabase
            .from('conversations')
            .select('*')
            .eq(
                'id',
                conversation_id
            )
            .single();

        if (
            conversationError
        ) {

            throw conversationError;

        }

        if (
            !conversation
                .participant_ids
                ?.includes(
                    req.user.id
                )
        ) {

            return res.status(403).json({

                success: false,

                message:
                    'Not authorized for this conversation'

            });

        }

        const {
            data,
            error
        } = await supabase
            .from('messages')
            .insert([
                {
                    conversation_id,

                    sender_id:
                        req.user.id,

                    content:
                        content.trim()
                }
            ])
            .select()
            .single();

        if (error)
            throw error;

        res.status(201).json({

            success: true,

            message: data

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to send message'

        });

    }

});


/* GET CONVERSATION MESSAGES */
router.get(
    '/conversation/:id',
    auth,
    async (req, res) => {

        try {

            const {
                data: conversation,
                error: conversationError
            } = await supabase
                .from('conversations')
                .select('*')
                .eq(
                    'id',
                    req.params.id
                )
                .single();

            if (
                conversationError
            ) {

                throw conversationError;

            }

            if (
                !conversation
                    .participant_ids
                    ?.includes(
                        req.user.id
                    )
            ) {

                return res.status(403).json({

                    success: false,

                    message:
                        'Not authorized for this conversation'

                });

            }

            const {
                data,
                error
            } = await supabase
                .from('messages')
                .select('*')
                .eq(
                    'conversation_id',
                    req.params.id
                )
                .order(
                    'created_at',
                    {
                        ascending: true
                    }
                );

            if (error)
                throw error;

            res.json({

                success: true,

                messages: data

            });

        }
        catch (err) {

            console.error(err);

            res.status(500).json({

                success: false,

                message:
                    'Failed to load messages'

            });

        }

    }
);

module.exports = router;