const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const jobRepo = require('../repositories/job.repository');

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const jobs = await jobRepo.listJobs();
    return res.json({ jobs });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load job listings' });
  }
});

router.post('/', authenticate, authorize('recruiter', 'admin'), async (req, res) => {
  try {
    const { title, company, description = '', minCgpa = 0, allowedBranches, maxBacklogs = 0, packageLpa } = req.body;

    if (!title || !company || !Array.isArray(allowedBranches) || allowedBranches.length === 0 || packageLpa === undefined) {
      return res.status(400).json({ error: 'title, company, allowedBranches[], and packageLpa are required' });
    }

    const job = await jobRepo.createJob({
      title: String(title).trim(),
      company: String(company).trim(),
      description: String(description).trim(),
      minCgpa: Number(minCgpa),
      allowedBranches: allowedBranches.map((b) => String(b).trim().toUpperCase()),
      maxBacklogs: Number(maxBacklogs),
      packageLpa: Number(packageLpa),
      createdBy: req.user.id,
    });

    return res.status(201).json({ job });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create job listing' });
  }
});

module.exports = router;
