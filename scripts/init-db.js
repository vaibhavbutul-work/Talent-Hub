const fs = require('fs');
const path = require('path');
require('dotenv').config();
const pool = require('../src/config/db');

async function initDb() {
  if (!process.env.DATABASE_URL) {
    console.error('Error: DATABASE_URL is not set in .env or environment variables.');
    process.exit(1);
  }

  try {
    const schemaSql = fs.readFileSync(path.join(__dirname, '..', 'db', 'schema.sql'), 'utf8');
    const seedSql = fs.readFileSync(path.join(__dirname, '..', 'db', 'seed.sql'), 'utf8');

    console.log('Running db/schema.sql...');
    await pool.query(schemaSql);

    console.log('Running db/seed.sql...');
    await pool.query(seedSql);

    // Ensure storage/offers/ exists and create the 3 seeded dummy offer files
    const offersDir = path.join(__dirname, '..', 'storage', 'offers');
    fs.mkdirSync(offersDir, { recursive: true });

    const dummyOffers = [
      {
        filename: 'offer-student1-job1.txt',
        content: 'DUMMY OFFER LETTER\nStudent: Student One (TH2027CSE001)\nRole: Software Engineer Intern at AlphaTech\n',
      },
      {
        filename: 'offer-student6-job3.txt',
        content: 'DUMMY OFFER LETTER\nStudent: Student Six (TH2027ECE001)\nRole: Embedded Systems Engineer at GammaChips\n',
      },
      {
        filename: 'offer-student11-job4.txt',
        content: 'DUMMY OFFER LETTER\nStudent: Student Eleven (TH2027ME001)\nRole: Mechanical Design Engineer at DeltaMotors\n',
      },
    ];

    for (const offer of dummyOffers) {
      fs.writeFileSync(path.join(offersDir, offer.filename), offer.content, 'utf8');
    }

    console.log('Database initialized and seeded successfully.');
  } catch (err) {
    console.error('Failed to initialize database:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

initDb();
