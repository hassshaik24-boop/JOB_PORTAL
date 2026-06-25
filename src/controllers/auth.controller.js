const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// Register
const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.render('auth/register', {
        error: 'Email already exists',
        success: null,
      });
    }

    // Create user
    const user = await User.create({ name, email, password, role });

    // Generate token & set cookie
    const token = generateToken(user._id, user.role);
    res.cookie('token', token, { httpOnly: true });

    // Redirect based on role
    if (user.role === 'recruiter') {
      return res.redirect('/company');
    }
    res.redirect('/jobs');
  } catch (error) {
    res.render('auth/register', { error: error.message, success: null });
  }
};

// Login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.render('auth/login', {
        error: 'Invalid email or password',
        success: null,
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.render('auth/login', {
        error: 'Invalid email or password',
        success: null,
      });
    }

    const token = generateToken(user._id, user.role);
    res.cookie('token', token, { httpOnly: true });

    if (user.role === 'recruiter') {
      return res.redirect('/company');
    }
    res.redirect('/jobs');
  } catch (error) {
    res.render('auth/login', { error: error.message, success: null });
  }
};

// Logout
const logout = (req, res) => {
  res.clearCookie('token');
  res.redirect('/auth/login');
};

module.exports = { register, login, logout };