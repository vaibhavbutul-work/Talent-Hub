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

  // 1. Student attempts POST /api/jobs (RBAC check)
  const jobRes = await fetch(`${BASE_URL}/api/jobs`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${loginData.token}`,
    },
    body: JSON.stringify({
      title: 'Unauthorized Job',
      company: 'TestCo',
      min_cgpa: 7.0,
      eligible_branches: ['CSE'],
      deadline: '2027-05-01',
    }),
  });
  const jobBody = await jobRes.json();

  // 2. Student1 attempts to download Offer #2 (owned by student #6)
  const offerRes = await fetch(`${BASE_URL}/api/offers/2/download`, {
    headers: { Authorization: `Bearer ${loginData.token}` },
  });
  const offerBody = await offerRes.json();

  console.log('Test: RBAC on POST /api/jobs & Ownership on GET /api/offers/:id/download');
  console.log('POST /api/jobs as student1 -> Status:', jobRes.status, 'Body:', JSON.stringify(jobBody));
  console.log('GET /api/offers/2/download as student1 -> Status:', offerRes.status, 'Body:', JSON.stringify(offerBody));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
