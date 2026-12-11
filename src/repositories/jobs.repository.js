const pool = require('../config/db');

async function listAll() {
  const result = await pool.query(
    'SELECT id, title, company, description, min_cgpa, eligible_branches, deadline, created_by, created_at FROM jobs ORDER BY id DESC'
  );
  return result.rows;
}

async function findById(jobId) {
  const result = await pool.query(
    'SELECT id, title, company, description, min_cgpa, eligible_branches, deadline, created_by, created_at FROM jobs WHERE id = $1',
    [jobId]
  );
  return result.rows[0] || null;
}

async function createJob({ title, company, description, minCgpa, eligibleBranches, deadline, createdBy }) {
  const result = await pool.query(
    `INSERT INTO jobs (title, company, description, min_cgpa, eligible_branches, deadline, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, title, company, description, min_cgpa, eligible_branches, deadline, created_by, created_at`,
    [title, company, description, minCgpa, eligibleBranches, deadline, createdBy]
  );
  return result.rows[0];
}

module.exports = {
  listAll,
  findById,
  createJob,
};
