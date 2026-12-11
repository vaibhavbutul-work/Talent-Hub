const { Pool } = require('pg');
const env = require('../config/env');

let pool = null;

if (env.databaseUrl) {
  pool = new Pool({
    connectionString: env.databaseUrl,
  });
}

function isPgEnabled() {
  return pool !== null;
}

async function query(text, params = []) {
  if (!pool) {
    throw new Error('PostgreSQL pool is not configured; using in-memory store.');
  }
  return pool.query(text, params);
}

module.exports = {
  isPgEnabled,
  query,
  pool,
};
