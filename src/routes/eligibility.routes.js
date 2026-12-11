const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const { calculateEligibility } = require('../services/eligibility.service');

const router = express.Router();

/**
 * Authenticated student checks their own eligibility for a job.
 * Student ID is derived strictly from the verified JWT session (prevents IDOR).
 */
router.get('/:jobId', authenticate, authorize('student'), async (req, res) => {
  try {
    if (!req.user.studentId) {
      return res.status(404).json({ error: 'Student profile not linked to account' });
    }
    const jobId = Number(req.params.jobId);
    if (!Number.isInteger(jobId) || jobId <= 0) {
      return res.status(400).json({ error: 'Invalid jobId' });
    }

    const result = await calculateEligibility(req.user.studentId, jobId);
    return res.json(result);
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message || 'Eligibility check failed' });
  }
});

/**
 * Admin or self-check route with explicit object-level ownership enforcement.
 */
router.get('/student/:studentId/job/:jobId', authenticate, async (req, res) => {
  try {
    const requestedStudentId = Number(req.params.studentId);
    const jobId = Number(req.params.jobId);

    if (!Number.isInteger(requestedStudentId) || requestedStudentId <= 0 || !Number.isInteger(jobId) || jobId <= 0) {
      return res.status(400).json({ error: 'Invalid studentId or jobId' });
    }

    const isOwner = req.user.role === 'student' && req.user.studentId === requestedStudentId;
    const isPrivileged = req.user.role === 'admin' || req.user.role === 'recruiter';
    if (!isOwner && !isPrivileged) {
      return res.status(403).json({ error: 'Forbidden: cannot access another student eligibility' });
    }

    const result = await calculateEligibility(requestedStudentId, jobId);
    return res.json(result);
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message || 'Eligibility check failed' });
  }
});

module.exports = router;
