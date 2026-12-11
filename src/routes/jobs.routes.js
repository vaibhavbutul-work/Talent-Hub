const express = require('express');
const authenticate = require('../middleware/auth');
const requireRole = require('../middleware/roles');
const jobsController = require('../controllers/jobs.controller');

const router = express.Router();

router.get('/', authenticate, jobsController.listJobs);
router.post('/', authenticate, requireRole('recruiter', 'admin'), jobsController.createJob);

module.exports = router;
