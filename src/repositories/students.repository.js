const pool = require('../config/db');

async function findByUserId(userId) {
  const result = await pool.query(
    `SELECT s.id, s.user_id, u.name, u.email, s.roll_number, s.branch, s.cgpa, s.graduation_year, s.phone, s.created_at
     FROM students s
     JOIN users u ON u.id = s.user_id
     WHERE s.user_id = $1`,
    [userId]
  );
  return result.rows[0] || null;
}

async function findById(studentId) {
  const result = await pool.query(
    'SELECT id, user_id, roll_number, branch, cgpa, graduation_year, phone, created_at FROM students WHERE id = $1',
    [studentId]
  );
  return result.rows[0] || null;
}

async function searchStudents({ branch, minCgpa }) {
  const conditions = [];
  const params = [];

  if (branch) {
    params.push(branch.toUpperCase());
    conditions.push(`s.branch = $${params.length}`);
  }
  if (minCgpa !== undefined && minCgpa !== null && minCgpa !== '') {
    params.push(Number(minCgpa));
    conditions.push(`s.cgpa >= $${params.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const result = await pool.query(
    `SELECT s.id, u.name, u.email, s.roll_number, s.branch, s.cgpa, s.graduation_year
     FROM students s
     JOIN users u ON u.id = s.user_id
     ${whereClause}
     ORDER BY s.cgpa DESC, s.id ASC`,
    params
  );
  return result.rows;
}

module.exports = {
  findByUserId,
  findById,
  searchStudents,
};
