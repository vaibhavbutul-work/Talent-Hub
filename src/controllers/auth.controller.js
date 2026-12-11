const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const usersRepo = require('../repositories/users.repository');
const studentsRepo = require('../repositories/students.repository');

const SALT_ROUNDS = 10;
const ALLOWED_BRANCHES = ['CSE', 'ECE', 'ME', 'CIVIL'];

async function register(req, res, next) {
  let client;
  try {
    const {
      name,
      email,
      password,
      role,
      rollNumber,
      branch,
      cgpa,
      graduationYear,
      phone,
    } = req.body;

    if (role !== undefined && role !== 'student') {
      return res.status(403).json({ error: 'Only student self-registration is allowed' });
    }

    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'name is required' });
    }
    if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ error: 'A valid email is required' });
    }
    if (!password || typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ error: 'password must be at least 8 characters' });
    }
    if (!rollNumber || typeof rollNumber !== 'string' || !rollNumber.trim()) {
      return res.status(400).json({ error: 'rollNumber is required' });
    }

    const normalizedBranch = typeof branch === 'string' ? branch.trim().toUpperCase() : '';
    if (!ALLOWED_BRANCHES.includes(normalizedBranch)) {
      return res.status(400).json({ error: 'branch must be one of CSE, ECE, ME, or CIVIL' });
    }

    const numericCgpa = Number(cgpa);
    if (cgpa === undefined || cgpa === null || cgpa === '' || !Number.isFinite(numericCgpa) || numericCgpa < 0 || numericCgpa > 10) {
      return res.status(400).json({ error: 'cgpa must be a number between 0 and 10' });
    }

    const numericYear = Number(graduationYear);
    if (!Number.isInteger(numericYear) || numericYear < 2000 || numericYear > 2100) {
      return res.status(400).json({ error: 'graduationYear must be a valid integer year' });
    }

    if (!phone || typeof phone !== 'string' || !phone.trim()) {
      return res.status(400).json({ error: 'phone is required' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedRoll = rollNumber.trim();

    const existing = await usersRepo.findByEmail(normalizedEmail);
    if (existing) {
      return res.status(409).json({ error: 'Email is already registered' });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    client = await pool.connect();
    await client.query('BEGIN');

    const userResult = await client.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role, created_at',
      [name.trim(), normalizedEmail, passwordHash, 'student']
    );
    const user = userResult.rows[0];

    const studentResult = await client.query(
      `INSERT INTO students (user_id, roll_number, branch, cgpa, graduation_year, phone)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, user_id, roll_number, branch, cgpa, graduation_year, phone, created_at`,
      [user.id, normalizedRoll, normalizedBranch, numericCgpa, numericYear, phone.trim()]
    );
    const student = studentResult.rows[0];

    await client.query('COMMIT');

    return res.status(201).json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      student,
    });
  } catch (err) {
    if (client) {
      try {
        await client.query('ROLLBACK');
      } catch {
        // ignore rollback error
      }
    }
    if (err.code === '23505') {
      const detail = String(err.detail || '');
      if (detail.includes('roll_number')) {
        return res.status(409).json({ error: 'Roll number is already registered' });
      }
      return res.status(409).json({ error: 'Email is already registered' });
    }
    return next(err);
  } finally {
    if (client) {
      client.release();
    }
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'email and password are required' });
    }

    const user = await usersRepo.findByEmail(String(email).trim().toLowerCase());
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    let studentId = null;
    if (user.role === 'student') {
      const student = await studentsRepo.findByUserId(user.id);
      studentId = student ? student.id : null;
    }

    const token = jwt.sign(
      { id: user.id, role: user.role, studentId },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    return res.status(200).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        role: user.role,
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  register,
  login,
};
