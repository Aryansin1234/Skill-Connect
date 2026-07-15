const express = require('express');
const router = express.Router();

const multer = require('multer');

const upload = multer({
    storage: multer.memoryStorage()
});

const auth =
    require('../middleware/auth');

const supabase =
    require('../db/supabase');


router.post('/resume',
    auth,
    upload.single('file'),
    async (req, res) => {

        try {

            if (!req.file) {

                return res.status(400).json({

                    success: false,

                    message:
                        'No file uploaded'

                });

            }

            const allowedTypes = [
                'application/pdf'
            ];

            if (
                !allowedTypes.includes(
                    req.file.mimetype
                )
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        'Only PDF files are allowed'

                });

            }

            if (
                req.file.size >
                5 * 1024 * 1024
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        'File size must be under 5MB'

                });

            }

            const {
                data: profile,
                error: profileFetchError
            } = await supabase
                .from('profiles')
                .select('id')
                .eq(
                    'user_id',
                    req.user.id
                )
                .maybeSingle();

            if (profileFetchError)
                throw profileFetchError;

            if (!profile) {

                return res.status(400).json({

                    success: false,

                    message:
                        'Create profile first'

                });

            }

            const fileName =
                `${req.user.id}.pdf`;

            const {
                error: uploadError
            } = await supabase
                .storage
                .from('resumes')
                .upload(
                    fileName,
                    req.file.buffer,
                    {
                        contentType:
                            'application/pdf',

                        upsert: true
                    }
                );

            if (uploadError)
                throw uploadError;

            const {
                data: publicData
            } = supabase
                .storage
                .from('resumes')
                .getPublicUrl(
                    fileName
                );

            if (
                !publicData ||
                !publicData.publicUrl
            ) {

                throw new Error(
                    'Failed to generate resume URL'
                );

            }

            const resumeUrl =
                publicData.publicUrl;

            const {
                error: profileUpdateError
            } = await supabase
                .from('profiles')
                .update({

                    resume_url:
                        resumeUrl

                })
                .eq(
                    'user_id',
                    req.user.id
                );

            if (profileUpdateError)
                throw profileUpdateError;

            res.json({

                success: true,

                resume_url:
                    resumeUrl

            });

        }
        catch (err) {

            console.error(
                'Resume Upload Error:',
                err
            );

            res.status(500).json({

                success: false,

                message:
                    'Failed to upload resume'

            });

        }

    }
);
module.exports = router;