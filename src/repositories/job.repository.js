const db = require('../db');
const { getMemoryStore } = require('../db/memoryStore');

async function listJobs() {
  if (db.isPgEnabled()) {
    const result = await db.query(
      'SELECT id, title, company, description, min_cgpa, allowed_branches, max_backlogs, package_lpa, created_by, created_at FROM jobs ORDER BY id DESC'
    );
    return result.rows;
  }

  const store = getMemoryStore();
  return [...store.jobs].sort((a, b) => b.id - a.id);
}

async function findById(jobId) {
  if (db.isPgEnabled()) {
    const result = await db.query(
      'SELECT id, title, company, description, min_cgpa, allowed_branches, max_backlogs, package_lpa, created_by, created_at FROM jobs WHERE id = $1',
      [jobId]
    );
    return result.rows[0] || null;
  }

  const store = getMemoryStore();
  return store.jobs.find((j) => j.id === Number(jobId)) || null;
}

async function createJob({ title, company, description, minCgpa, allowedBranches, maxBacklogs, packageLpa, createdBy }) {
  if (db.isPgEnabled()) {
    const result = await db.query(
      `INSERT INTO jobs (title, company, description, min_cgpa, allowed_branches, max_backlogs, package_lpa, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, title, company, description, min_cgpa, allowed_branches, max_backlogs, package_lpa, created_by, created_at`,
      [title, company, description, minCgpa, allowedBranches, maxBacklogs, packageLpa, createdBy]
    );
    return result.rows[0];
  }

  const store = getMemoryStore();
  store.counters.jobs += 1;
  const job = {
    id: store.counters.jobs,
    title,
    company,
    description: description || '',
    min_cgpa: Number(minCgpa),
    allowed_branches: allowedBranches,
    max_backlogs: Number(maxBacklogs),
    package_lpa: Number(packageLpa),
    created_by: createdBy,
    created_at: new Date().toISOString(),
  };
  store.jobs.push(job);
  return job;
}

module.exports = {
  listJobs,
  findById,
  createJob,
};
