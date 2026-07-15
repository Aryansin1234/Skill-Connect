const express = require('express');

const router = express.Router();

const auth =
    require('../middleware/auth');

const supabase =
    require('../db/supabase');


/* SEND MESSAGE */
router.post('/send',
    auth,
    async (req, res) => {

        try {

            const {
                receiver_id,
                message
            } = req.body;

            if (
                !receiver_id ||
                !message?.trim()
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        'receiver_id and message are required'

                });

            }

            const cleanMessage =
                message.trim();

            if (
                cleanMessage.length > 1000
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        'Message cannot exceed 1000 characters'

                });

            }

            if (
                receiver_id ===
                req.user.id
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        'Cannot message yourself'

                });

            }

            const {
                data: receiver,
                error: receiverError
            } = await supabase
                .from('profiles')
                .select('user_id')
                .eq(
                    'user_id',
                    receiver_id
                )
                .maybeSingle();

            if (receiverError)
                throw receiverError;

            if (!receiver) {

                return res.status(404).json({

                    success: false,

                    message:
                        'Receiver not found'

                });

            }

            const {
                data,
                error
            } = await supabase
                .from('messages')
                .insert([{
                    sender_id:
                        req.user.id,

                    receiver_id,

                    message:
                        cleanMessage,

                    is_read:
                        false
                }])
                .select()
                .single();

            if (error)
                throw error;

            const io =
                req.app.get('io');

            io.to(receiver_id).emit(
                'receive_message',
                {
                    id: data.id,
                    sender_id: req.user.id,
                    receiver_id,
                    message: data.message,
                    created_at: data.created_at
                }
            );

            io.to(receiver_id).emit(
                'new_notification',
                {
                    type: 'message',
                    title: 'New Message',
                    message:
                        'You received a new message'
                }
            );

            await supabase
                .from('notifications')
                .insert([{
                    user_id:
                        receiver_id,

                    title:
                        'New Message',

                    message:
                        'You received a new message'
                }]);

            res.json({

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

    }
);


/* GET CONVERSATIONS */
/* GET CONVERSATIONS */
router.get('/conversations',
    auth,
    async (req, res) => {

        try {

            const userId =
                req.user.id;

            const {
                data,
                error
            } = await supabase
                .from('messages')
                .select('*')
                .or(
                    `sender_id.eq.${userId},receiver_id.eq.${userId}`
                )
                .order(
                    'created_at',
                    {
                        ascending: false
                    }
                );

            if (error)
                throw error;

            const convMap = {};

            for (const m of data || []) {

                const partnerId =
                    m.sender_id === userId
                        ? m.receiver_id
                        : m.sender_id;

                if (!convMap[partnerId]) {

                    convMap[partnerId] = {

                        partner_id:
                            partnerId,

                        last_message:
                            m.message,

                        last_at:
                            m.created_at,

                        unread_count:
                            0

                    };

                }

                if (
                    m.receiver_id === userId &&
                    m.is_read === false
                ) {

                    convMap[
                        partnerId
                    ].unread_count++;

                }

            }

            const partnerIds =
                Object.keys(convMap);

            if (!partnerIds.length) {

                return res.json({

                    success: true,

                    conversations: []

                });

            }

            const {
                data: profiles,
                error: profileError
            } = await supabase
                .from('profiles')
                .select(`
                    user_id,
                    full_name,
                    branch
                `)
                .in(
                    'user_id',
                    partnerIds
                );

            if (profileError)
                throw profileError;

            const profileMap = {};

            for (const p of profiles || []) {

                profileMap[
                    p.user_id
                ] = p;

            }

            const conversations =

                partnerIds.map(id => ({

                    partner_id:
                        id,

                    partner_name:
                        profileMap[id]
                            ?.full_name
                        ||
                        'Unknown User',

                    partner_role:
                        profileMap[id]
                            ?.branch
                        ||
                        'Member',

                    last_message:
                        convMap[id]
                            .last_message,

                    last_at:
                        convMap[id]
                            .last_at,

                    unread_count:
                        convMap[id]
                            .unread_count

                }))
                    .sort(
                        (a, b) =>
                            new Date(
                                b.last_at
                            ) -
                            new Date(
                                a.last_at
                            )
                    );

            res.json({

                success: true,

                conversations

            });

        }
        catch (err) {

            console.error(err);

            res.status(500).json({

                success: false,

                message:
                    'Failed to load conversations'

            });

        }

    }
);

router.post('/read/:userId',
    auth,
    async (req,res)=>{

        try{

            const senderId =
                req.params.userId;

            const myId =
                req.user.id;

            const { error } =
                await supabase
                    .from('messages')
                    .update({
                        is_read:true
                    })
                    .eq(
                        'sender_id',
                        senderId
                    )
                    .eq(
                        'receiver_id',
                        myId
                    )
                    .eq(
                        'is_read',
                        false
                    );

            if(error)
                throw error;

            res.json({
                success:true
            });

        }
        catch(err){

            console.error(err);

            res.status(500).json({
                success:false
            });

        }

    }
);
/* GET CHAT WITH USER */
router.get('/:userId',
    auth,
    async (req, res) => {

        try {

            const otherUser =
                req.params.userId;

            const userId =
                req.user.id;

            const {
                data,
                error
            } = await supabase
                .from('messages')
                .select('*')
                .or(
                    `and(sender_id.eq.${userId},receiver_id.eq.${otherUser}),and(sender_id.eq.${otherUser},receiver_id.eq.${userId})`
                )
                .order(
                    'created_at',
                    {
                        ascending:
                            true
                    }
                );

            if (error)
                throw error;

            res.json({

                success: true,

                messages:
                    data || []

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