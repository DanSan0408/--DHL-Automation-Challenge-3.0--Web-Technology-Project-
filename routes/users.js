const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

// @route   GET /api/users/admin-email
// @desc    Get all administrator email addresses for broadcasts
// @access  Public (or Private if using auth middleware)
router.get('/admin-email', userController.getAdminEmail);

module.exports = router;