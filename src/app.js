const path = require('path');
const express = require('express');

const authRoutes = require('./routes/auth.routes');
const jobRoutes = require('./routes/job.routes');
const eligibilityRoutes = require('./routes/eligibility.routes');
const studentRoutes = require('./routes/student.routes');
const offerRoutes = require('./routes/offer.routes');

const app = express();

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});

app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'talent-hub' });
});

app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/eligibility', eligibilityRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/offers', offerRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

module.exports = app;
