const Job = require('../models/Job');
const Company = require('../models/Company');
const Application = require('../models/Application');

// Get all jobs
const getAllJobs = async (req, res) => {
  try {
    const { search, location, jobType, experience } = req.query;

    let filter = { status: 'open' };

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { skills: { $regex: search, $options: 'i' } },
      ];
    }

    if (location) filter.location = { $regex: location, $options: 'i' };
    if (jobType) filter.jobType = jobType;
    if (experience) filter.experience = experience;

    const jobs = await Job.find(filter)
      .populate('company')
      .populate('recruiter', 'name email')
      .sort({ createdAt: -1 });

    res.render('jobs/index', {
      jobs,
      user: req.user || null,
      search: search || '',
      location: location || '',
      jobType: jobType || '',
      experience: experience || '',
    });
  } catch (error) {
    res.status(500).send(error.message);
  }
};

// Get single job
const getJobDetail = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('company')
      .populate('recruiter', 'name email');

    if (!job) return res.redirect('/jobs');

    let hasApplied = false;
    if (req.user) {
      const application = await Application.findOne({
        job: job._id,
        candidate: req.user._id,
      });
      hasApplied = !!application;
    }

    res.render('jobs/detail', {
      job,
      user: req.user || null,
      hasApplied,
    });
  } catch (error) {
    res.status(500).send(error.message);
  }
};

// Create job — recruiter only
const createJob = async (req, res) => {
  try {
    const {
      title,
      description,
      location,
      jobType,
      experience,
      skills,
      salaryMin,
      salaryMax,
      requirements,
    } = req.body;

    const company = await Company.findOne({ recruiter: req.user._id });
    if (!company) {
      return res.redirect('/company');
    }

    await Job.create({
      title,
      description,
      location,
      jobType,
      experience,
      skills: skills.split(',').map((s) => s.trim()),
      requirements: requirements.split(',').map((r) => r.trim()),
      salary: { min: salaryMin, max: salaryMax },
      company: company._id,
      recruiter: req.user._id,
    });

    res.redirect('/jobs/dashboard/recruiter');
  } catch (error) {
    res.status(500).send(error.message);
  }
};

// Delete job — recruiter only
const deleteJob = async (req, res) => {
  try {
    await Job.findByIdAndDelete(req.params.id);
    res.redirect('/jobs/dashboard/recruiter');
  } catch (error) {
    res.status(500).send(error.message);
  }
};

// Recruiter dashboard
const getRecruiterDashboard = async (req, res) => {
  try {
    const company = await Company.findOne({ recruiter: req.user._id });

    const jobs = await Job.find({ recruiter: req.user._id }).populate(
      'company'
    );

    res.render('dashboard/recruiter', {
      user: req.user,
      company,
      jobs,
      error: null,
      success: null,
    });
  } catch (error) {
    res.status(500).send(error.message);
  }
};

// Candidate dashboard
const getCandidateDashboard = async (req, res) => {
  try {
    const applications = await Application.find({ candidate: req.user._id })
      .populate('job')
      .populate('company')
      .sort({ createdAt: -1 });

    res.render('dashboard/candidate', {
      user: req.user,
      applications,
    });
  } catch (error) {
    res.status(500).send(error.message);
  }
};

module.exports = {
  getAllJobs,
  getJobDetail,
  createJob,
  deleteJob,
  getRecruiterDashboard,
  getCandidateDashboard,
};