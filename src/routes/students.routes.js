const express = require('express');
const authenticate = require('../middleware/auth');
const requireRole = require('../middleware/roles');
const studentsController = require('../controllers/students.controller');

const router = express.Router();

router.get('/me', authenticate, requireRole('student'), studentsController.getMe);
router.get('/search', authenticate, requireRole('recruiter', 'admin'), studentsController.search);

module.exports = router;
