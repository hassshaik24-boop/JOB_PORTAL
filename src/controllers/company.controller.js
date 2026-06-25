const Company = require('../models/Company');
const { uploadToCloudinary } = require('../utils/cloudinary');

// Get all companies / recruiter ka company page
const getCompanyPage = async (req, res) => {
  try {
    const company = await Company.findOne({ recruiter: req.user._id });

    res.render('company/index', {
      company,
      user: req.user,
      error: null,
      success: null,
    });
  } catch (error) {
    res.status(500).send(error.message);
  }
};

// Create company
const createCompany = async (req, res) => {
  try {
    const { name, description, website, location, industry, size } = req.body;

    // Check already exists
    const existing = await Company.findOne({ recruiter: req.user._id });
    if (existing) {
      return res.render('company/index', {
        company: existing,
        user: req.user,
        error: 'Company already exists!',
        success: null,
      });
    }

    let logoUrl = '';

    // Upload logo to Cloudinary
    if (req.file) {
      const result = await uploadToCloudinary(
        req.file.buffer,
        'job-portal/logos',
        'image'
      );
      logoUrl = result.secure_url;
    }

    const company = await Company.create({
      name,
      description,
      website,
      location,
      industry,
      size,
      logo: logoUrl,
      recruiter: req.user._id,
    });

    res.render('company/index', {
      company,
      user: req.user,
      error: null,
      success: 'Company created successfully!',
    });
  } catch (error) {
    res.render('company/index', {
      company: null,
      user: req.user,
      error: error.message,
      success: null,
    });
  }
};

// Update company
const updateCompany = async (req, res) => {
  try {
    const { name, description, website, location, industry, size } = req.body;

    const company = await Company.findOne({ recruiter: req.user._id });
    if (!company) {
      return res.redirect('/company');
    }

    let logoUrl = company.logo;

    if (req.file) {
      const result = await uploadToCloudinary(
        req.file.buffer,
        'job-portal/logos',
        'image'
      );
      logoUrl = result.secure_url;
    }

    company.name = name || company.name;
    company.description = description || company.description;
    company.website = website || company.website;
    company.location = location || company.location;
    company.industry = industry || company.industry;
    company.size = size || company.size;
    company.logo = logoUrl;

    await company.save();

    res.render('company/index', {
      company,
      user: req.user,
      error: null,
      success: 'Company updated successfully!',
    });
  } catch (error) {
    res.status(500).send(error.message);
  }
};

module.exports = { getCompanyPage, createCompany, updateCompany };