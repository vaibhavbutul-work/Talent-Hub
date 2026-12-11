const { describe, it, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../src/app');
const pool = require('../src/config/db');

describe('Talent Hub API Integration Tests', () => {
  after(async () => {
    await pool.end();
  });

  it('GET /health returns 200 without authentication', async () => {
    const res = await request(app).get('/health');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { status: 'ok' });
  });

  it('Returns 401 when accessing protected route without a token', async () => {
    const res = await request(app).get('/api/jobs');
    assert.equal(res.status, 401);
    assert.ok(res.body.error);
  });

  it('POST /api/auth/register creates user + student profile, validates input, returns 409 on duplicate, and GET /api/students/me works', async () => {
    const uniqueSuffix = `${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const uniqueEmail = `newstudent_${uniqueSuffix}@example.com`;
    const uniqueRoll = `TH2027CSE_${uniqueSuffix}`;

    const okRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'New Test Student',
        email: uniqueEmail,
        password: 'TestUser@123',
        rollNumber: uniqueRoll,
        branch: 'CSE',
        cgpa: 8.65,
        graduationYear: 2027,
        phone: '555-0199',
      });

    assert.equal(okRes.status, 201);
    assert.equal(okRes.body.email, uniqueEmail);
    assert.equal(okRes.body.role, 'student');
    assert.equal(okRes.body.password_hash, undefined);
    assert.equal(okRes.body.student.roll_number, uniqueRoll);
    assert.equal(okRes.body.student.branch, 'CSE');

    // Login as the newly registered student and verify GET /api/students/me
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: uniqueEmail, password: 'TestUser@123' });
    assert.equal(loginRes.status, 200);
    assert.ok(loginRes.body.token);

    const meRes = await request(app)
      .get('/api/students/me')
      .set('Authorization', `Bearer ${loginRes.body.token}`);
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.roll_number, uniqueRoll);
    assert.equal(meRes.body.branch, 'CSE');

    // Duplicate email returns 409
    const dupRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Duplicate Student',
        email: uniqueEmail,
        password: 'TestUser@123',
        rollNumber: `${uniqueRoll}_2`,
        branch: 'ECE',
        cgpa: 7.5,
        graduationYear: 2027,
        phone: '555-0200',
      });
    assert.equal(dupRes.status, 409);
    assert.ok(dupRes.body.error);

    // Invalid input returns 400
    const badRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Bad Input',
        email: `bad_${uniqueSuffix}@example.com`,
        password: 'short',
        rollNumber: `${uniqueRoll}_3`,
        branch: 'INVALID',
        cgpa: 12,
        graduationYear: 2027,
        phone: '555-0201',
      });
    assert.equal(badRes.status, 400);
    assert.ok(badRes.body.error);

    // Non-student role returns 403
    const forbiddenRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Fake Admin',
        email: `admin_${uniqueSuffix}@example.com`,
        password: 'TestUser@123',
        role: 'admin',
        rollNumber: `${uniqueRoll}_4`,
        branch: 'CSE',
        cgpa: 8.0,
        graduationYear: 2027,
        phone: '555-0202',
      });
    assert.equal(forbiddenRes.status, 403);
    assert.ok(forbiddenRes.body.error);
  });

  it('POST /api/auth/login succeeds with valid credentials and fails with wrong password', async () => {
    const okRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'student1@example.com', password: 'TestPass@123' });

    assert.equal(okRes.status, 200);
    assert.ok(okRes.body.token);
    assert.equal(okRes.body.user.role, 'student');
    assert.equal(okRes.body.user.password_hash, undefined);

    const failRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'student1@example.com', password: 'WrongPassword' });

    assert.equal(failRes.status, 401);
    assert.ok(failRes.body.error);
  });

  it('Role check: student cannot create a job (403), recruiter can (201)', async () => {
    const studentLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'student1@example.com', password: 'TestPass@123' });
    const studentToken = studentLogin.body.token;

    const studentRes = await request(app)
      .post('/api/jobs')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        title: 'Unauthorized Job',
        company: 'TestCo',
        min_cgpa: 7.0,
        eligible_branches: ['CSE'],
        deadline: '2027-05-01',
      });
    assert.equal(studentRes.status, 403);
    assert.ok(studentRes.body.error);

    const recruiterLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'recruiter1@example.com', password: 'TestPass@123' });
    const recruiterToken = recruiterLogin.body.token;

    const recruiterRes = await request(app)
      .post('/api/jobs')
      .set('Authorization', `Bearer ${recruiterToken}`)
      .send({
        title: `Cloud Intern ${Date.now()}`,
        company: 'TestCloud',
        description: 'Automated test job',
        min_cgpa: 7.5,
        eligible_branches: ['CSE', 'ECE'],
        deadline: '2027-05-01',
      });
    assert.equal(recruiterRes.status, 201);
    assert.match(recruiterRes.body.title, /^Cloud Intern/);
  });

  it('Eligibility check returns eligible=true for eligible student and eligible=false for ineligible student', async () => {
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'student1@example.com', password: 'TestPass@123' });
    const token = loginRes.body.token;

    // Student 1 (CSE, 8.80) vs Job 1 (min_cgpa 7.50, CSE/ECE) -> eligible
    const eligibleRes = await request(app)
      .get('/api/eligibility/1/1')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(eligibleRes.status, 200);
    assert.deepEqual(eligibleRes.body, { eligible: true, reasons: [] });

    // Student 1 cannot access Student 4's eligibility (IDOR prevented -> 403)
    const idorRes = await request(app)
      .get('/api/eligibility/4/1')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(idorRes.status, 403);

    // Student 4 (CSE, 6.85) checks own eligibility vs Job 1 (min_cgpa 7.50, CSE/ECE) -> ineligible
    const student4Login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'student4@example.com', password: 'TestPass@123' });
    const ineligibleRes = await request(app)
      .get('/api/eligibility/4/1')
      .set('Authorization', `Bearer ${student4Login.body.token}`);
    assert.equal(ineligibleRes.status, 200);
    assert.equal(ineligibleRes.body.eligible, false);
    assert.ok(Array.isArray(ineligibleRes.body.reasons));
    assert.ok(ineligibleRes.body.reasons.length > 0);
  });

  it('GET /api/students/search filters students by branch and minCgpa for recruiter without exposing phone', async () => {
    const recruiterLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'recruiter1@example.com', password: 'TestPass@123' });
    const token = recruiterLogin.body.token;

    const res = await request(app)
      .get('/api/students/search?branch=CSE&minCgpa=7.5')
      .set('Authorization', `Bearer ${token}`);

    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.students));
    assert.ok(res.body.students.length >= 4);
    for (const s of res.body.students) {
      assert.equal(s.branch, 'CSE');
      assert.ok(Number(s.cgpa) >= 7.5);
      assert.equal(s.phone, undefined);
      assert.equal(s.user_id, undefined);
    }
  });

  it('GET /api/offers/:id/download allows owner to download offer letter', async () => {
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'student1@example.com', password: 'TestPass@123' });
    const token = loginRes.body.token;

    const mineRes = await request(app)
      .get('/api/offers/mine')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(mineRes.status, 200);
    assert.ok(mineRes.body.offers.length >= 1);

    const downloadRes = await request(app)
      .get('/api/offers/1/download')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(downloadRes.status, 200);
    assert.match(downloadRes.text, /DUMMY OFFER LETTER/);
  });
});
