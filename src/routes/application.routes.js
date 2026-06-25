const express = require('express');
const router = express.Router();
const { applyJob, getApplications, updateStatus } = require('../controllers/application.controller');
const { protect } = require('../middlewares/auth.middleware');
const { role } = require('../middlewares/role.middleware');
const { upload } = require('../utils/cloudinary');

router.post('/apply/:jobId', protect, role('candidate'), upload.single('resume'), applyJob);
router.get('/', protect, role('recruiter'), getApplications);
router.post('/status/:id', protect, role('recruiter'), updateStatus);

module.exports = router;