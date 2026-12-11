const studentsRepo = require('../repositories/students.repository');
const jobsRepo = require('../repositories/jobs.repository');

async function checkEligibility(studentId, jobId) {
  const student = await studentsRepo.findById(studentId);
  if (!student) {
    const err = new Error('Student not found');
    err.status = 404;
    throw err;
  }

  const job = await jobsRepo.findById(jobId);
  if (!job) {
    const err = new Error('Job not found');
    err.status = 404;
    throw err;
  }

  const reasons = [];
  if (Number(student.cgpa) < Number(job.min_cgpa)) {
    reasons.push(`CGPA ${student.cgpa} is below minimum required ${job.min_cgpa}`);
  }
  if (!Array.isArray(job.eligible_branches) || !job.eligible_branches.includes(student.branch)) {
    reasons.push(`Branch ${student.branch} is not in eligible branches (${(job.eligible_branches || []).join(', ')})`);
  }

  return {
    eligible: reasons.length === 0,
    reasons,
  };
}

module.exports = {
  checkEligibility,
};
