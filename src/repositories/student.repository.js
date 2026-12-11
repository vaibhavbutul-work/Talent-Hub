const db = require('../db');
const { getMemoryStore } = require('../db/memoryStore');

async function findByUserId(userId) {
  if (db.isPgEnabled()) {
    const result = await db.query(
      'SELECT id, user_id, usn, branch, cgpa, backlogs, graduation_year FROM students WHERE user_id = $1',
      [userId]
    );
    return result.rows[0] || null;
  }

  const store = getMemoryStore();
  const s = store.students.find((st) => st.user_id === Number(userId));
  if (!s) return null;
  return {
    id: s.id,
    user_id: s.user_id,
    usn: s.usn,
    branch: s.branch,
    cgpa: s.cgpa,
    backlogs: s.backlogs,
    graduation_year: s.graduation_year,
  };
}

async function findById(studentId) {
  if (db.isPgEnabled()) {
    const result = await db.query(
      'SELECT id, user_id, usn, branch, cgpa, backlogs, graduation_year FROM students WHERE id = $1',
      [studentId]
    );
    return result.rows[0] || null;
  }

  const store = getMemoryStore();
  const s = store.students.find((st) => st.id === Number(studentId));
  if (!s) return null;
  return {
    id: s.id,
    user_id: s.user_id,
    usn: s.usn,
    branch: s.branch,
    cgpa: s.cgpa,
    backlogs: s.backlogs,
    graduation_year: s.graduation_year,
  };
}

async function createStudent({ userId, usn, branch, cgpa, backlogs = 0, graduationYear, phone = null, personalEmail = null }) {
  if (db.isPgEnabled()) {
    const result = await db.query(
      `INSERT INTO students (user_id, usn, branch, cgpa, backlogs, graduation_year, phone, personal_email)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, user_id, usn, branch, cgpa, backlogs, graduation_year`,
      [userId, usn, branch, cgpa, backlogs, graduationYear, phone, personalEmail]
    );
    return result.rows[0];
  }

  const store = getMemoryStore();
  store.counters.students += 1;
  const student = {
    id: store.counters.students,
    user_id: userId,
    usn,
    branch,
    cgpa: Number(cgpa),
    backlogs: Number(backlogs),
    graduation_year: Number(graduationYear),
    phone,
    personal_email: personalEmail,
  };
  store.students.push(student);
  return {
    id: student.id,
    user_id: student.user_id,
    usn: student.usn,
    branch: student.branch,
    cgpa: student.cgpa,
    backlogs: student.backlogs,
    graduation_year: student.graduation_year,
  };
}

/**
 * Searches students by branch using parameterized queries.
 * Excludes sensitive PII (phone, personal_email) from search responses.
 */
async function searchByBranch(branch) {
  if (db.isPgEnabled()) {
    const result = await db.query(
      'SELECT id, user_id, usn, branch, cgpa, backlogs, graduation_year FROM students WHERE branch = $1 ORDER BY cgpa DESC',
      [branch]
    );
    return result.rows;
  }

  const store = getMemoryStore();
  return store.students
    .filter((s) => s.branch === branch)
    .map((s) => ({
      id: s.id,
      user_id: s.user_id,
      usn: s.usn,
      branch: s.branch,
      cgpa: s.cgpa,
      backlogs: s.backlogs,
      graduation_year: s.graduation_year,
    }))
    .sort((a, b) => b.cgpa - a.cgpa);
}

module.exports = {
  findByUserId,
  findById,
  createStudent,
  searchByBranch,
};
