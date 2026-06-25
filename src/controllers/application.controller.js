const Application = require('../models/Application');
const Job = require('../models/Job');
const { uploadToCloudinary } = require('../utils/cloudinary');

// Apply for job
const applyJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId).populate('company');

    if (!job) return res.redirect('/jobs');

    // Check already applied
    const existing = await Application.findOne({
      job: job._id,
      candidate: req.user._id,
    });

    if (existing) {
      return res.redirect(`/jobs/${job._id}`);
    }

    const { coverLetter } = req.body;

    let resumeUrl = req.user.resume || '';

    // Upload resume if provided
    if (req.file) {
      const result = await uploadToCloudinary(
        req.file.buffer,
        'job-portal/resumes',
        'raw'
      );
      resumeUrl = result.secure_url;
    }

    await Application.create({
      job: job._id,
      candidate: req.user._id,
      recruiter: job.recruiter,
      company: job.company._id,
      coverLetter,
      resume: resumeUrl,
    });

    // Add candidate to job applicants
    job.applicants.push(req.user._id);
    await job.save();

    res.redirect('/dashboard/candidate');
  } catch (error) {
    res.status(500).send(error.message);
  }
};

// Get all applications — recruiter only
const getApplications = async (req, res) => {
  try {
    const applications = await Application.find({ recruiter: req.user._id })
      .populate('job')
      .populate('candidate', 'name email avatar resume skills location')
      .populate('company')
      .sort({ createdAt: -1 });

    res.render('application/index', {
      applications,
      user: req.user,
    });
  } catch (error) {
    res.status(500).send(error.message);
  }
};

// Update application status — recruiter only
const updateStatus = async (req, res) => {
  try {
    const { status } = req.body;

    await Application.findByIdAndUpdate(req.params.id, { status });

    res.redirect('/application');
  } catch (error) {
    res.status(500).send(error.message);
  }
};

module.exports = { applyJob, getApplications, updateStatus };