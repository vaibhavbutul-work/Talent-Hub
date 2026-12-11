const bcrypt = require('bcrypt');
const crypto = require('crypto');

/**
 * In-memory data store used when DATABASE_URL is not configured.
 * Mirrors the PostgreSQL schema for local development and automated testing.
 */
function createInitialState() {
  const passwordHash = bcrypt.hashSync('Password@123', 10);

  const users = [
    {
      id: 1,
      name: 'Aarav Sharma',
      email: 'aarav@kletech.ac.in',
      password_hash: passwordHash,
      role: 'student',
      created_at: new Date().toISOString(),
    },
    {
      id: 2,
      name: 'Priya Nair',
      email: 'priya@kletech.ac.in',
      password_hash: passwordHash,
      role: 'student',
      created_at: new Date().toISOString(),
    },
    {
      id: 3,
      name: 'TechCorp Recruiter',
      email: 'recruiter@techcorp.com',
      password_hash: passwordHash,
      role: 'recruiter',
      created_at: new Date().toISOString(),
    },
    {
      id: 4,
      name: 'Placement Admin',
      email: 'admin@kletech.ac.in',
      password_hash: passwordHash,
      role: 'admin',
      created_at: new Date().toISOString(),
    },
  ];

  const students = [
    {
      id: 1,
      user_id: 1,
      usn: '01FE23BCS001',
      branch: 'CSE',
      cgpa: 8.75,
      backlogs: 0,
      graduation_year: 2027,
      phone: '+91-9876543210',
      personal_email: 'aarav.personal@example.com',
    },
    {
      id: 2,
      user_id: 2,
      usn: '01FE23BEC014',
      branch: 'ECE',
      cgpa: 7.40,
      backlogs: 1,
      graduation_year: 2027,
      phone: '+91-9123456780',
      personal_email: 'priya.personal@example.com',
    },
  ];

  const jobs = [
    {
      id: 1,
      title: 'Software Engineer Intern',
      company: 'TechCorp',
      description: 'Full-stack Node.js and cloud engineering internship.',
      min_cgpa: 7.5,
      allowed_branches: ['CSE', 'ISE', 'AIML'],
      max_backlogs: 0,
      package_lpa: 12.0,
      created_by: 3,
      created_at: new Date().toISOString(),
    },
    {
      id: 2,
      title: 'Embedded Systems Engineer',
      company: 'SiliconWorks',
      description: 'Firmware and hardware-software co-design role.',
      min_cgpa: 7.0,
      allowed_branches: ['ECE', 'EEE', 'CSE'],
      max_backlogs: 1,
      package_lpa: 9.5,
      created_by: 3,
      created_at: new Date().toISOString(),
    },
  ];

  const offer_letters = [
    {
      id: 1,
      student_id: 1,
      job_id: 1,
      token: crypto.randomBytes(24).toString('hex'),
      filename: `offer-${crypto.randomUUID()}.txt`,
      content: 'Congratulations Aarav Sharma! You have been offered Software Engineer Intern at TechCorp (12.0 LPA).',
      issued_at: new Date().toISOString(),
    },
    {
      id: 2,
      student_id: 2,
      job_id: 2,
      token: crypto.randomBytes(24).toString('hex'),
      filename: `offer-${crypto.randomUUID()}.txt`,
      content: 'Congratulations Priya Nair! You have been offered Embedded Systems Engineer at SiliconWorks (9.5 LPA).',
      issued_at: new Date().toISOString(),
    },
  ];

  return {
    users,
    students,
    jobs,
    offer_letters,
    counters: {
      users: users.length,
      students: students.length,
      jobs: jobs.length,
      offer_letters: offer_letters.length,
    },
  };
}

let state = createInitialState();

function resetMemoryStore() {
  state = createInitialState();
}

function getMemoryStore() {
  return state;
}

module.exports = {
  getMemoryStore,
  resetMemoryStore,
};
