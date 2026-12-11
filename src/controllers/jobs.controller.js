const jobsRepo = require('../repositories/jobs.repository');

async function listJobs(req, res, next) {
  try {
    const jobs = await jobsRepo.listAll();
    return res.status(200).json({ jobs });
  } catch (err) {
    return next(err);
  }
}

async function createJob(req, res, next) {
  try {
    const { title, company, description = '', min_cgpa, eligible_branches, deadline } = req.body;

    if (!title || !company || min_cgpa === undefined || !Array.isArray(eligible_branches) || eligible_branches.length === 0 || !deadline) {
      return res.status(400).json({
        error: 'title, company, min_cgpa, eligible_branches[], and deadline are required',
      });
    }

    const job = await jobsRepo.createJob({
      title: String(title).trim(),
      company: String(company).trim(),
      description: String(description).trim(),
      minCgpa: Number(min_cgpa),
      eligibleBranches: eligible_branches.map((b) => String(b).trim().toUpperCase()),
      deadline,
      createdBy: req.user.id,
    });

    return res.status(201).json(job);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listJobs,
  createJob,
};
