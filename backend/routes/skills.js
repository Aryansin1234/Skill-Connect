const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const supabase = require('../db/supabase');


/* GET ALL SKILLS */
router.get('/', async (req, res) => {

    try {

        const {
            data,
            error
        } = await supabase
            .from('skills')
            .select('*')
            .order('name');

        if (error)
            throw error;

        res.json({

            success: true,

            skills: data

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to load skills'

        });

    }

});


/* ADD SKILL */
router.post('/add', auth, async (req, res) => {

    try {

        const {
            skill_id,
            custom_skill,
            level
        } = req.body;

        if (
            !skill_id &&
            !custom_skill
        ) {

            return res.status(400).json({

                success: false,

                message:
                    'skill_id or custom_skill is required'

            });

        }

        const validLevels = [
            'Beginner',
            'Intermediate',
            'Advanced',
            'Expert'
        ];

        if (
            level &&
            !validLevels.includes(level)
        ) {

            return res.status(400).json({

                success: false,

                message:
                    'Invalid skill level'

            });

        }

        let finalSkillId = skill_id;

        if (custom_skill) {

            const skillName =
                custom_skill.trim();

            if (!skillName) {

                return res.status(400).json({

                    success: false,

                    message:
                        'Skill name cannot be empty'

                });

            }

            if (
                skillName.length > 50
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        'Skill name cannot exceed 50 characters'

                });

            }

            const {
                data: existingSkill
            } = await supabase
                .from('skills')
                .select('*')
                .ilike(
                    'name',
                    skillName
                )
                .maybeSingle();

            if (existingSkill) {

                finalSkillId =
                    existingSkill.id;

            }
            else {

                const {
                    data: newSkill,
                    error: newSkillError
                } = await supabase
                    .from('skills')
                    .insert([
                        {
                            name: skillName,
                            category: 'Other'
                        }
                    ])
                    .select()
                    .single();

                if (newSkillError)
                    throw newSkillError;

                finalSkillId =
                    newSkill.id;

            }

        }
        else {

            const {
                data: skillExists
            } = await supabase
                .from('skills')
                .select('id')
                .eq(
                    'id',
                    skill_id
                )
                .maybeSingle();

            if (!skillExists) {

                return res.status(404).json({

                    success: false,

                    message:
                        'Skill not found'

                });

            }

        }

        const {
            data: existingUserSkill
        } = await supabase
            .from('user_skills')
            .select('id')
            .eq(
                'user_id',
                req.user.id
            )
            .eq(
                'skill_id',
                finalSkillId
            )
            .maybeSingle();

        if (existingUserSkill) {

            return res.status(400).json({

                success: false,

                message:
                    'Skill already added'

            });

        }

        const {
            data,
            error
        } = await supabase
            .from('user_skills')
            .insert([
                {
                    user_id:
                        req.user.id,

                    skill_id:
                        finalSkillId,

                    level:
                        level || 'Beginner'
                }
            ])
            .select();

        if (error)
            throw error;

        res.status(201).json({

            success: true,

            data

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to add skill'

        });

    }

});


/* MY SKILLS */
router.get('/me', auth, async (req, res) => {

    try {

        const {
            data,
            error
        } = await supabase
            .from('user_skills')
            .select(`
                id,
                level,
                skills (
                    id,
                    name,
                    category
                )
            `)
            .eq(
                'user_id',
                req.user.id
            );

        if (error)
            throw error;

        res.json({

            success: true,

            skills: data

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to load your skills'

        });

    }

});


/* DELETE SKILL */
router.delete('/:id', auth, async (req, res) => {

    try {

        const {
            error
        } = await supabase
            .from('user_skills')
            .delete()
            .eq(
                'id',
                req.params.id
            )
            .eq(
                'user_id',
                req.user.id
            );

        if (error)
            throw error;

        res.json({

            success: true

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to delete skill'

        });

    }

});


/* USER SKILLS */
router.get('/user/:id', async (req, res) => {

    try {

        const {
            data,
            error
        } = await supabase
            .from('user_skills')
            .select(`
                id,
                level,
                skills (
                    id,
                    name,
                    category
                )
            `)
            .eq(
                'user_id',
                req.params.id
            );

        if (error)
            throw error;

        res.json({

            success: true,

            skills: data

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to load user skills'

        });

    }

});

module.exports = router;