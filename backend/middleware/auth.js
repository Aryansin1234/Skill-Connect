const supabase = require('../db/supabase');

const auth = async (req, res, next) => {

    try {

        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {

            return res.status(401).json({
                success: false,
                message: 'Authorization header missing'
            });

        }

        const token = authHeader.substring(7).trim();

        if (!token) {

            return res.status(401).json({
                success: false,
                message: 'No token provided'
            });

        }

        const { data, error } = await supabase.auth.getUser(token);

        if (error) {

            console.error('Token Validation Error:', error);

            return res.status(401).json({
                success: false,
                message: 'Invalid or expired token'
            });

        }

        if (!data || !data.user) {

            return res.status(401).json({
                success: false,
                message: 'User not found'
            });

        }

        req.user = {
            id: data.user.id,
            email: data.user.email
        };

        next();

    } catch (err) {

        console.error('Auth Middleware Error:', err);

        return res.status(500).json({
            success: false,
            message: 'Authentication failed'
        });

    }

};

module.exports = auth;