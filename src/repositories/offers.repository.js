const pool = require('../config/db');

async function findByStudentId(studentId) {
  const result = await pool.query(
    `SELECT o.id, o.student_id, o.job_id, j.title AS job_title, j.company, o.filename, o.file_path, o.issued_at
     FROM offer_letters o
     JOIN jobs j ON j.id = o.job_id
     WHERE o.student_id = $1
     ORDER BY o.issued_at DESC`,
    [studentId]
  );
  return result.rows;
}

async function findById(offerId) {
  const result = await pool.query(
    'SELECT id, student_id, job_id, filename, file_path, issued_at FROM offer_letters WHERE id = $1',
    [offerId]
  );
  return result.rows[0] || null;
}

module.exports = {
  findByStudentId,
  findById,
};
