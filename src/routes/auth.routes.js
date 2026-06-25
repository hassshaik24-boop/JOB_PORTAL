const express = require('express');
const router = express.Router();
const { register, login, logout } = require('../controllers/auth.controller');

// GET routes
router.get('/register', (req, res) => {
  res.render('auth/register', { error: null, success: null });
});

router.get('/login', (req, res) => {
  res.render('auth/login', { error: null, success: null });
});

// POST routes
router.post('/register', register);
router.post('/login', login);
router.get('/logout', logout);

module.exports = router;