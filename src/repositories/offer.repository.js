const crypto = require('crypto');
const db = require('../db');
const { getMemoryStore } = require('../db/memoryStore');

async function listByStudentId(studentId) {
  if (db.isPgEnabled()) {
    const result = await db.query(
      'SELECT id, student_id, job_id, token, filename, issued_at FROM offer_letters WHERE student_id = $1 ORDER BY issued_at DESC',
      [studentId]
    );
    return result.rows;
  }

  const store = getMemoryStore();
  return store.offer_letters
    .filter((o) => o.student_id === Number(studentId))
    .map(({ id, student_id, job_id, token, filename, issued_at }) => ({
      id,
      student_id,
      job_id,
      token,
      filename,
      issued_at,
    }));
}

async function findByToken(token) {
  if (db.isPgEnabled()) {
    const result = await db.query(
      'SELECT id, student_id, job_id, token, filename, content, issued_at FROM offer_letters WHERE token = $1',
      [token]
    );
    return result.rows[0] || null;
  }

  const store = getMemoryStore();
  return store.offer_letters.find((o) => o.token === token) || null;
}

async function createOfferLetter({ studentId, jobId, content }) {
  const token = crypto.randomBytes(24).toString('hex');
  const filename = `offer-${crypto.randomUUID()}.txt`;

  if (db.isPgEnabled()) {
    const result = await db.query(
      `INSERT INTO offer_letters (student_id, job_id, token, filename, content)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, student_id, job_id, token, filename, issued_at`,
      [studentId, jobId, token, filename, content]
    );
    return result.rows[0];
  }

  const store = getMemoryStore();
  store.counters.offer_letters += 1;
  const offer = {
    id: store.counters.offer_letters,
    student_id: Number(studentId),
    job_id: Number(jobId),
    token,
    filename,
    content,
    issued_at: new Date().toISOString(),
  };
  store.offer_letters.push(offer);
  return {
    id: offer.id,
    student_id: offer.student_id,
    job_id: offer.job_id,
    token: offer.token,
    filename: offer.filename,
    issued_at: offer.issued_at,
  };
}

module.exports = {
  listByStudentId,
  findByToken,
  createOfferLetter,
};
