const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const supabase = require('../db/supabase');


/* CREATE PROFILE */
router.post('/create', auth, async (req, res) => {

    try {

        const {
    username,
    full_name,
    bio,

    profession,
    location,
    company,
    experience,

    github_url,
    linkedin_url,
    website_url
} = req.body;

        if (!full_name?.trim()) {

    return res.status(400).json({

        success: false,

        message:
            'Full name is required'

    });

}

if (
    !profession?.trim() ||
    !location?.trim() ||
    !experience?.trim() ||
    !github_url?.trim() ||
    !linkedin_url?.trim() ||
    !bio?.trim()
) {

    return res.status(400).json({

        success: false,

        message:
            'All required profile fields must be filled'

    });

}

        if (
            !username?.trim()
        ) {

            return res.status(400).json({

                success: false,

                message:
                    'Username is required'

            });

        }

        if (
            bio &&
            bio.length > 1000
        ) {

            return res.status(400).json({

                success: false,

                message:
                    'Bio cannot exceed 1000 characters'

            });

        }

        const {
            data: existingProfile
        } = await supabase
            .from('profiles')
            .select('id')
            .eq(
                'user_id',
                req.user.id
            )
            .maybeSingle();

        if (existingProfile) {

            return res.status(400).json({

                success: false,

                message:
                    'Profile already exists'

            });

        }

        const {
            data: existingUsername
        } = await supabase
            .from('profiles')
            .select('id')
            .eq(
                'username',
                username
            )
            .maybeSingle();

        if (existingUsername) {

            return res.status(400).json({

                success: false,

                message:
                    'Username already taken'

            });

        }

        const {
            data,
            error
        } = await supabase
            .from('profiles')
            .insert([
                {
    user_id: req.user.id,

    username,
    full_name,
    bio,

    profession,
    location,
    company,
    experience,

    github_url,
    linkedin_url,
    website_url
}
            ])
            .select()
            .single();

        if (error)
            throw error;

        res.status(201).json({

            success: true,

            profile: data

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to create profile'

        });

    }

});


/* GET MY PROFILE */
/* GET MY PROFILE */
router.get('/me', auth, async (req, res) => {

    try {

        const {
            data: profileData,
            error
        } = await supabase
            .from('profiles')
            .select('*')
            .eq(
                'user_id',
                req.user.id
            )
            .maybeSingle();

        if (error)
            throw error;

        if (!profileData) {

            return res.json({

                success: true,

                profile: null

            });

        }

        let profileStrength = 0;

if (profileData.full_name)
    profileStrength += 10;

if (profileData.username)
    profileStrength += 10;

if (profileData.profession)
    profileStrength += 10;

if (profileData.location)
    profileStrength += 10;

if (profileData.experience)
    profileStrength += 10;

if (profileData.github_url)
    profileStrength += 10;

if (profileData.linkedin_url)
    profileStrength += 10;

if (profileData.bio)
    profileStrength += 10;

if (profileData.resume_url)
    profileStrength += 10;

if (profileData.website_url)
    profileStrength += 5;

if (profileData.company)
    profileStrength += 5;

        const {
            data: userSkills
        } = await supabase
            .from('user_skills')
            .select('id')
            .eq(
                'user_id',
                req.user.id
            );

        if (
            userSkills &&
            userSkills.length > 0
        ) {

            profileStrength += 20;

        }

        profileData.profile_strength =
            profileStrength;

        res.json({

            success: true,

            profile: profileData

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to load profile'

        });

    }

});


/* UPDATE PROFILE */
router.put('/update', auth, async (req, res) => {

    try {

        const {
            username,
            full_name,
            bio,
            profession,
            location,
            company,
            experience,
            github_url,
            linkedin_url,
            website_url
        } = req.body;

        if (!full_name?.trim()) {

            return res.status(400).json({

                success: false,
                message: 'Full name is required'

            });

        }

        if (
            !profession?.trim() ||
            !location?.trim() ||
            !experience?.trim() ||
            !github_url?.trim() ||
            !linkedin_url?.trim() ||
            !bio?.trim()
        ) {

            return res.status(400).json({

                success: false,
                message: 'All required profile fields must be filled'

            });

        }

        if (bio && bio.length > 1000) {

            return res.status(400).json({

                success: false,
                message: 'Bio cannot exceed 1000 characters'

            });

        }

        if (username) {

            const {
                data: usernameOwner
            } = await supabase
                .from('profiles')
                .select('user_id')
                .eq('username', username)
                .maybeSingle();

            if (
                usernameOwner &&
                usernameOwner.user_id !== req.user.id
            ) {

                return res.status(400).json({

                    success: false,
                    message: 'Username already taken'

                });

            }

        }

        const updateData = {};
        if (username?.trim()) updateData.username = username.trim();
        if (full_name?.trim()) updateData.full_name = full_name.trim();
        if (bio !== undefined) updateData.bio = bio;
        if (profession?.trim()) updateData.profession = profession.trim();
        if (location?.trim()) updateData.location = location.trim();
        if (company !== undefined) updateData.company = company;
        if (experience?.trim()) updateData.experience = experience.trim();
        if (github_url?.trim()) updateData.github_url = github_url.trim();
        if (linkedin_url?.trim()) updateData.linkedin_url = linkedin_url.trim();
        if (website_url?.trim()) updateData.website_url = website_url.trim();

        const {
            data: profile,
            error
        } = await supabase
            .from('profiles')
            .update(updateData)
            .eq('user_id', req.user.id)
            .select()
            .single();

        if (error)
            throw error;

        res.json({

            success: true,
            profile

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,
            message: 'Failed to update profile'

        });

    }

});


/* PEOPLE */
router.get('/people', async (req, res) => {

    try {

        const {
            data,
            error
        } = await supabase
            .from('profiles')
            .select('*')
            .order(
                'full_name'
            )
            .limit(100);

        if (error)
            throw error;

        res.json({

            success: true,

            profiles: data

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to load people'

        });

    }

});


/* USER PROFILE */
router.get('/user/:id', async (req, res) => {

    try {

        const {
    data,
    error
} = await supabase
    .from('profiles')
    .select('*')
    .eq(
    'user_id',
    req.params.id
)
    .maybeSingle();

        if (error)
    throw error;

if (!data) {

    return res.status(404).json({

        success: false,

        message:
            'Profile not found'

    });

}

        res.json({

            success: true,

            profile: data

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to load profile'

        });

    }

});

module.exports = router;