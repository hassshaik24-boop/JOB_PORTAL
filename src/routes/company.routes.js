const express = require('express');
const router = express.Router();
const { getCompanyPage, createCompany, updateCompany } = require('../controllers/company.controller');
const { protect } = require('../middlewares/auth.middleware');
const { role } = require('../middlewares/role.middleware');
const { upload } = require('../utils/cloudinary');

router.get('/', protect, role('recruiter'), getCompanyPage);
router.post('/create', protect, role('recruiter'), upload.single('logo'), createCompany);
router.post('/update', protect, role('recruiter'), upload.single('logo'), updateCompany);

module.exports = router;