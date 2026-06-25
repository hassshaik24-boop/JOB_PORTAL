const express = require('express');
const router = express.Router();
const {
  getAllJobs,
  getJobDetail,
  createJob,
  deleteJob,
  getRecruiterDashboard,
  getCandidateDashboard,
} = require('../controllers/job.controller');
const { protect } = require('../middlewares/auth.middleware');
const { role } = require('../middlewares/role.middleware');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Optional auth middleware
const optionalAuth = async (req, res, next) => {
  try {
    const token = req.cookies.token;
    if (!token) return next();
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    req.user = user;
    next();
  } catch (error) {
    next();
  }
};

router.get('/', optionalAuth, getAllJobs);
router.get('/dashboard/recruiter', protect, role('recruiter'), getRecruiterDashboard);
router.get('/dashboard/candidate', protect, role('candidate'), getCandidateDashboard);
router.get('/:id', optionalAuth, getJobDetail);
router.post('/create', protect, role('recruiter'), createJob);
router.post('/delete/:id', protect, role('recruiter'), deleteJob);

module.exports = router;