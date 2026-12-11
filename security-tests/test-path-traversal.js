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

  const traversalRes = await fetch(`${BASE_URL}/api/offers/..%2F..%2F.env/download`, {
    headers: { Authorization: `Bearer ${loginData.token}` },
  });
  const traversalBody = await traversalRes.json();

  console.log('Test: Path Traversal Attempt on GET /api/offers/:id/download');
  console.log('Requested: GET /api/offers/..%2F..%2F.env/download');
  console.log('Status:', traversalRes.status);
  console.log('Body:', JSON.stringify(traversalBody));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
