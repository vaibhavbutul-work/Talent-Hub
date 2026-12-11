const BASE_URL = 'http://localhost:3000';

async function main() {
  const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'recruiter1@example.com', password: 'TestPass@123' }),
  });
  const loginData = await loginRes.json();
  if (!loginRes.ok) {
    throw new Error(`Login failed: ${loginRes.status} ${JSON.stringify(loginData)}`);
  }

  const searchRes = await fetch(`${BASE_URL}/api/students/search?branch=CSE&minCgpa=8.5`, {
    headers: { Authorization: `Bearer ${loginData.token}` },
  });
  const searchBody = await searchRes.json();
  const sample = searchBody.students && searchBody.students[0] ? searchBody.students[0] : {};

  console.log('Test: Excess Personal Data in GET /api/students/search');
  console.log('Logged in as: recruiter1@example.com (role=recruiter)');
  console.log('Status:', searchRes.status);
  console.log('Fields returned per student:', Object.keys(sample).join(', '));
  console.log('Sample student record:', JSON.stringify(sample));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
