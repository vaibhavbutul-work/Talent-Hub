const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const studentRepo = require('../repositories/student.repository');

const router = express.Router();

/**
 * Search students by branch (recruiter/admin only).
 * Uses parameterized queries and strict branch format validation.
 */
router.get('/search', authenticate, authorize('recruiter', 'admin'), async (req, res) => {
  try {
    const branch = String(req.query.branch || '').trim().toUpperCase();
    if (!branch || !/^[A-Z0-9_-]{2,16}$/.test(branch)) {
      return res.status(400).json({ error: 'Valid branch query parameter is required (e.g., CSE, ECE)' });
    }

    const students = await studentRepo.searchByBranch(branch);
    return res.json({ students });
  } catch (err) {
    return res.status(500).json({ error: 'Student search failed' });
  }
});

module.exports = router;
