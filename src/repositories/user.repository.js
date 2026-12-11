const db = require('../db');
const { getMemoryStore } = require('../db/memoryStore');

async function findByEmail(email) {
  if (db.isPgEnabled()) {
    const result = await db.query(
      'SELECT id, name, email, password_hash, role, created_at FROM users WHERE email = $1',
      [email]
    );
    return result.rows[0] || null;
  }

  const store = getMemoryStore();
  return store.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase()) || null;
}

async function createUser({ name, email, passwordHash, role }) {
  if (db.isPgEnabled()) {
    const result = await db.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role, created_at',
      [name, email, passwordHash, role]
    );
    return result.rows[0];
  }

  const store = getMemoryStore();
  store.counters.users += 1;
  const user = {
    id: store.counters.users,
    name,
    email,
    password_hash: passwordHash,
    role,
    created_at: new Date().toISOString(),
  };
  store.users.push(user);
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    created_at: user.created_at,
  };
}

module.exports = {
  findByEmail,
  createUser,
};
