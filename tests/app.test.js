const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

const app = require('../src/app');
const { resetMemoryStore } = require('../src/db/memoryStore');

let server;
let baseUrl;

function request(method, path, { token, body } = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const headers = {};
    let payload = null;
    if (body !== undefined) {
      payload = JSON.stringify(body);
      headers['Content-Type'] = 'application/json';
      headers['Content-Length'] = Buffer.byteLength(payload);
    }
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const req = http.request(url, { method, headers }, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        let parsed = data;
        try {
          parsed = JSON.parse(data);
        } catch {
          // keep raw text
        }
        resolve({ status: res.statusCode, headers: res.headers, body: parsed });
      });
    });

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function loginAs(email, password = 'Password@123') {
  const res = await request('POST', '/api/auth/login', { body: { email, password } });
  assert.equal(res.status, 200);
  return res.body.token;
}

describe('TalentHub Functional & Security Test Suite', () => {
  before(async () => {
    server = app.listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  beforeEach(() => {
    resetMemoryStore();
  });

  it('GET /health returns ok', async () => {
    const res = await request('GET', '/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
    assert.equal(res.headers['x-frame-options'], 'DENY');
  });

  it('V1(a) RBAC: prevents student from creating a job listing, allows recruiter', async () => {
    const studentToken = await loginAs('aarav@kletech.ac.in');
    const studentRes = await request('POST', '/api/jobs', {
      token: studentToken,
      body: { title: 'Fake Job', company: 'Evil', allowedBranches: ['CSE'], packageLpa: 50 },
    });
    assert.equal(studentRes.status, 403);

    const recruiterToken = await loginAs('recruiter@techcorp.com');
    const recruiterRes = await request('POST', '/api/jobs', {
      token: recruiterToken,
      body: {
        title: 'Backend Engineer',
        company: 'CloudSystems',
        minCgpa: 7.0,
        allowedBranches: ['CSE', 'ISE'],
        maxBacklogs: 0,
        packageLpa: 14.5,
      },
    });
    assert.equal(recruiterRes.status, 201);
    assert.equal(recruiterRes.body.job.title, 'Backend Engineer');
  });

  it('V1(b) IDOR & V3 Data Minimization: student checks own eligibility without PII exposure and cannot access another student', async () => {
    const aaravToken = await loginAs('aarav@kletech.ac.in');

    // Own eligibility via session-derived route
    const ownRes = await request('GET', '/api/eligibility/1', { token: aaravToken });
    assert.equal(ownRes.status, 200);
    assert.equal(ownRes.body.eligible, true);
    assert.equal(ownRes.body.studentSummary.phone, undefined);
    assert.equal(ownRes.body.studentSummary.personal_email, undefined);

    // Attempt IDOR on student 2 (Priya)
    const idorRes = await request('GET', '/api/eligibility/student/2/job/1', { token: aaravToken });
    assert.equal(idorRes.status, 403);
  });

  it('V4 Predictable Identifiers: offer letter uses unguessable 48-char hex token and enforces ownership', async () => {
    const aaravToken = await loginAs('aarav@kletech.ac.in');
    const priyaToken = await loginAs('priya@kletech.ac.in');

    const myOffersRes = await request('GET', '/api/offers/my', { token: aaravToken });
    assert.equal(myOffersRes.status, 200);
    assert.equal(myOffersRes.body.offers.length, 1);

    const offerToken = myOffersRes.body.offers[0].token;
    assert.match(offerToken, /^[a-f0-9]{48}$/);

    // Owner can download
    const downloadOk = await request('GET', `/api/offers/${offerToken}/download`, { token: aaravToken });
    assert.equal(downloadOk.status, 200);
    assert.match(downloadOk.body, /Aarav Sharma/);

    // Another student cannot download
    const downloadForbidden = await request('GET', `/api/offers/${offerToken}/download`, { token: priyaToken });
    assert.equal(downloadForbidden.status, 403);
  });

  it('V5 SQL Injection: student search rejects SQL-like malicious input and returns valid branch results', async () => {
    const recruiterToken = await loginAs('recruiter@techcorp.com');

    const validRes = await request('GET', '/api/students/search?branch=CSE', { token: recruiterToken });
    assert.equal(validRes.status, 200);
    assert.equal(validRes.body.students.length, 1);
    assert.equal(validRes.body.students[0].usn, '01FE23BCS001');
    assert.equal(validRes.body.students[0].phone, undefined);

    const sqliRes = await request(
      'GET',
      `/api/students/search?branch=${encodeURIComponent("CSE' OR '1'='1")}`,
      { token: recruiterToken }
    );
    assert.equal(sqliRes.status, 400);
  });

  it('Regression: student registration and login work end-to-end', async () => {
    const regRes = await request('POST', '/api/auth/register', {
      body: {
        name: 'Kiran Rao',
        email: 'kiran@kletech.ac.in',
        password: 'StrongPassword@99',
        role: 'student',
        usn: '01FE23BCS099',
        branch: 'CSE',
        cgpa: 8.2,
        backlogs: 0,
        graduationYear: 2027,
      },
    });
    assert.equal(regRes.status, 201);
    assert.ok(regRes.body.token);

    const eligRes = await request('GET', '/api/eligibility/1', { token: regRes.body.token });
    assert.equal(eligRes.status, 200);
    assert.equal(eligRes.body.eligible, true);
  });
});
