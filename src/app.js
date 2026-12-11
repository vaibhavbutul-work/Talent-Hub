const path = require('path');
const express = require('express');
require('dotenv').config();

const authRoutes = require('./routes/auth.routes');
const studentsRoutes = require('./routes/students.routes');
const jobsRoutes = require('./routes/jobs.routes');
const eligibilityRoutes = require('./routes/eligibility.routes');
const offersRoutes = require('./routes/offers.routes');

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// Public health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentsRoutes);
app.use('/api/jobs', jobsRoutes);
app.use('/api/eligibility', eligibilityRoutes);
app.use('/api/offers', offersRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Centralized error handler (never leaks stack traces or SQL errors)
app.use((err, req, res, next) => {
  const status = err.status || 500;
  const message = status >= 500 ? 'Internal server error' : err.message;
  res.status(status).json({ error: message });
});

const PORT = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Talent Hub running on port ${PORT}`);
  });
}

module.exports = app;
