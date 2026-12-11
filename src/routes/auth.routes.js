const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const userRepo = require('../repositories/user.repository');
const studentRepo = require('../repositories/student.repository');

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role = 'student', usn, branch, cgpa, backlogs, graduationYear } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }
    if (!['student', 'recruiter'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role for self-registration' });
    }

    const existing = await userRepo.findByEmail(email);
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    if (role === 'student' && (!usn || !branch || cgpa === undefined || !graduationYear)) {
      return res.status(400).json({ error: 'Student registration requires usn, branch, cgpa, and graduationYear' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await userRepo.createUser({ name, email, passwordHash, role });

    let student = null;
    if (role === 'student') {
      student = await studentRepo.createStudent({
        userId: user.id,
        usn,
        branch: String(branch).toUpperCase(),
        cgpa: Number(cgpa),
        backlogs: Number(backlogs || 0),
        graduationYear: Number(graduationYear),
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
        studentId: student ? student.id : null,
      },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn }
    );

    return res.status(201).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentId: student ? student.id : null,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: 'Registration failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await userRepo.findByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    let studentId = null;
    if (user.role === 'student') {
      const student = await studentRepo.findByUserId(user.id);
      studentId = student ? student.id : null;
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
        studentId,
      },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn }
    );

    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentId,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: 'Login failed' });
  }
});

module.exports = router;
