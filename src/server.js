const app = require('./app');
const env = require('./config/env');
const db = require('./db');

app.listen(env.port, () => {
  const mode = db.isPgEnabled() ? 'PostgreSQL' : 'In-Memory Store';
  console.log(`TalentHub server running on http://localhost:${env.port} (${mode})`);
});
