const eligibilityService = require('../services/eligibility.service');

async function check(req, res, next) {
  try {
    const studentId = Number(req.params.studentId);
    const jobId = Number(req.params.jobId);

    if (!Number.isInteger(studentId) || studentId <= 0 || !Number.isInteger(jobId) || jobId <= 0) {
      return res.status(400).json({ error: 'studentId and jobId must be positive integers' });
    }

    const isOwner = req.user.role === 'student' && req.user.studentId === studentId;
    const isPrivileged = req.user.role === 'recruiter' || req.user.role === 'admin';
    if (!isOwner && !isPrivileged) {
      return res.status(403).json({ error: 'Forbidden: cannot check another student eligibility' });
    }

    const result = await eligibilityService.checkEligibility(studentId, jobId);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  check,
};
