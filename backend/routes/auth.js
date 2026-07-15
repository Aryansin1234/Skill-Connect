const express = require('express');
const router = express.Router();

const supabase = require('../db/supabase');

/* ==========================
   REGISTER
========================== */

router.post('/register', async (req, res) => {

    try {

        const { email, password } = req.body;

        if (!email || !password) {

            return res.status(400).json({

                success: false,
                message: 'Email and password are required'

            });

        }

        if (
            !email.includes('@')
        ) {

            return res.status(400).json({

                success: false,
                message: 'Invalid email'

            });

        }

        if (
            password.length < 6
        ) {

            return res.status(400).json({

                success: false,
                message:
                    'Password must be at least 6 characters'

            });

        }

        const {
            data,
            error
        } =
            await supabase.auth.admin.createUser({

                email: email.trim(),

                password,

                email_confirm: true

            });

        if (error)
            throw error;

        return res.status(201).json({

            success: true,

            user: data.user

        });

    }
    catch (err) {

        console.error(
            'Register Error:',
            err
        );

        return res.status(500).json({

            success: false,

            message:
                'Registration failed'

        });

    }

});

/* ==========================
   LOGIN
========================== */

router.post('/login', async (req, res) => {

    try {

        const {
            email,
            password
        } = req.body;

        if (
            !email ||
            !password
        ) {

            return res.status(400).json({

                success: false,

                message:
                    'Email and password are required'

            });

        }

        const {
            data,
            error
        } =
            await supabase.auth
                .signInWithPassword({

                    email: email.trim(),

                    password

                });

        if (error)
            throw error;

        return res.json({

            success: true,

            session:
                data.session,

            user:
                data.user

        });

    }
    catch (err) {

        console.error(
            'Login Error:',
            err
        );

        return res.status(401).json({

            success: false,

            message:
                'Invalid email or password'

        });

    }

});

module.exports = router;