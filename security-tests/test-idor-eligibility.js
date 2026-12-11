const BASE_URL = 'http://localhost:3000';

async function main() {
  const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'student1@example.com', password: 'TestPass@123' }),
  });
  const loginData = await loginRes.json();
  if (!loginRes.ok) {
    throw new Error(`Login failed: ${loginRes.status} ${JSON.stringify(loginData)}`);
  }

  // student1 (studentId = 1) requests eligibility for studentId = 4, jobId = 1
  const eligRes = await fetch(`${BASE_URL}/api/eligibility/4/1`, {
    headers: { Authorization: `Bearer ${loginData.token}` },
  });
  const eligBody = await eligRes.json();

  console.log('Test: IDOR on GET /api/eligibility/:studentId/:jobId');
  console.log('Logged in as: student1@example.com (studentId=1)');
  console.log('Requested: GET /api/eligibility/4/1');
  console.log('Status:', eligRes.status);
  console.log('Body:', JSON.stringify(eligBody));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
