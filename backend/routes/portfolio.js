router.post('/projects', auth, async (req, res) => {

    try {

        const {
            title,
            description,
            github_url,
            live_url
        } = req.body;

        if (
            !title?.trim()
        ) {

            return res.status(400).json({

                success: false,

                message:
                    'Project title is required'

            });

        }

        if (
            description &&
            description.length > 2000
        ) {

            return res.status(400).json({

                success: false,

                message:
                    'Description cannot exceed 2000 characters'

            });

        }

        const {
            data,
            error
        } = await supabase
            .from('projects')
            .insert([{

                owner_id:
                    req.user.id,

                title:
                    title.trim(),

                description:
                    description?.trim() || '',

                github_url:
                    github_url?.trim() || '',

                live_url:
                    live_url?.trim() || ''

            }])
            .select()
            .single();

        if (error)
            throw error;

        res.status(201).json({

            success: true,

            project: data

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to create project'

        });

    }

});

router.get('/projects', auth, async (req, res) => {

    try {

        const {
            data,
            error
        } = await supabase
            .from('projects')
            .select('*')
            .eq(
                'owner_id',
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

            projects: data

        });

    }
    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message:
                'Failed to load projects'

        });

    }

});