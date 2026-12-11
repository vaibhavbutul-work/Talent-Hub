const studentRepo = require('../repositories/student.repository');
const jobRepo = require('../repositories/job.repository');

/**
 * Evaluates whether a student meets all eligibility criteria for a job.
 * Returns only non-sensitive eligibility data (data minimization).
 */
async function calculateEligibility(studentId, jobId) {
  const student = await studentRepo.findById(studentId);
  if (!student) {
    const err = new Error('Student profile not found');
    err.status = 404;
    throw err;
  }

  const job = await jobRepo.findById(jobId);
  if (!job) {
    const err = new Error('Job listing not found');
    err.status = 404;
    throw err;
  }

  const reasons = [];
  if (Number(student.cgpa) < Number(job.min_cgpa)) {
    reasons.push(`CGPA ${student.cgpa} is below minimum required ${job.min_cgpa}`);
  }
  if (!job.allowed_branches.includes(student.branch)) {
    reasons.push(`Branch ${student.branch} is not in allowed branches (${job.allowed_branches.join(', ')})`);
  }
  if (Number(student.backlogs) > Number(job.max_backlogs)) {
    reasons.push(`Active backlogs (${student.backlogs}) exceed maximum allowed (${job.max_backlogs})`);
  }

  return {
    jobId: job.id,
    jobTitle: job.title,
    company: job.company,
    eligible: reasons.length === 0,
    reasons,
    studentSummary: {
      branch: student.branch,
      cgpa: student.cgpa,
      backlogs: student.backlogs,
    },
  };
}

module.exports = {
  calculateEligibility,
};
