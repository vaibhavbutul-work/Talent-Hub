# Talent Hub

Talent Hub is a campus placement portal built with Node.js, Express, and PostgreSQL (Neon). It supports three roles:
- **admin**: manages users and can perform all recruiter actions.
- **recruiter**: creates and lists job openings and searches student profiles.
- **student**: views their profile, checks job eligibility, and downloads their own offer letters.

## Prerequisites
- Node.js 24+
- A PostgreSQL database (such as Neon with `sslmode=require`)

## Setup Steps
1. Copy `.env.example` to `.env`:
   ```powershell
   Copy-Item .env.example .env
   ```
2. Fill in `DATABASE_URL` and `JWT_SECRET` inside `.env`.
3. Install dependencies:
   ```powershell
   npm install
   ```
4. Initialize and seed the database:
   ```powershell
   npm run db:init
   ```
5. Start the development server:
   ```powershell
   npm run dev
   ```

## API Endpoints

| Method | Path | Role | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | Health check (`{"status":"ok"}`) |
| `POST` | `/api/auth/register` | Public (`student` only) | Register a student user & profile (`name`, `email`, `password`, `rollNumber`, `branch`, `cgpa`, `graduationYear`, `phone`) |
| `POST` | `/api/auth/login` | Public | Authenticate and receive an 8h JWT |
| `GET` | `/api/students/me` | `student` | Get own student profile |
| `GET` | `/api/students/search` | `recruiter`, `admin` | Search students by `branch` and `minCgpa` |
| `GET` | `/api/jobs` | Any authenticated user | List all job openings |
| `POST` | `/api/jobs` | `recruiter`, `admin` | Create a new job opening |
| `GET` | `/api/eligibility/:studentId/:jobId` | Any authenticated user | Check student eligibility for a job |
| `GET` | `/api/offers/mine` | `student` | List own offer letters |
| `GET` | `/api/offers/:id/download` | `student` (owner) / `admin` | Download an offer letter file |

## Example `curl` Commands

Register a student:
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Test Student\",\"email\":\"newstudent@example.com\",\"password\":\"TestUser@123\",\"rollNumber\":\"TH2027CSE999\",\"branch\":\"CSE\",\"cgpa\":8.5,\"graduationYear\":2027,\"phone\":\"555-0199\"}"
```

Login:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"student1@example.com\",\"password\":\"TestPass@123\"}"
```

Call a protected endpoint (replace `<TOKEN>` with the JWT returned from login):
```bash
curl http://localhost:3000/api/students/me \
  -H "Authorization: Bearer <TOKEN>"
```

## Test Accounts (Test-Only Dummy Data)
> **Note:** All accounts in `db/seed.sql` are fake dummy data for local/lab testing only.

- **Admin:** `admin1@example.com` / `TestPass@123`
- **Recruiters:** `recruiter1@example.com`, `recruiter2@example.com` / `TestPass@123`
- **Students:** `student1@example.com` through `student20@example.com` / `TestPass@123`

## Running Tests
```powershell
npm test
```
