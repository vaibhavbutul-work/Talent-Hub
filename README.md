# TalentHub (Node.js)

Campus placement and eligibility management portal built with Node.js, Express 5, JWT authentication, and PostgreSQL (with an automatic in-memory fallback for local development and testing).

## Features
- **Authentication & RBAC (`/api/auth`)**: JWT-based login and registration with `bcrypt` password hashing and role-based access control (`student`, `recruiter`, `admin`).
- **Job Listings (`/api/jobs`)**: Authenticated job browsing and recruiter/admin-only job creation.
- **Eligibility Engine (`/api/eligibility`)**: Evaluates student CGPA, branch, and backlog criteria using session-derived student identity and minimized response payloads.
- **Student Search (`/api/students/search`)**: Recruiter/admin-only branch search using parameterized SQL queries and excluding sensitive PII.
- **Offer Letters (`/api/offers`)**: Cryptographically random 48-character hex tokens and UUID filenames with strict ownership verification.

## Getting Started
```bash
npm install
npm start
```
Open `http://localhost:3000` in your browser.

### Running Tests
```bash
npm test
```

### Demo Accounts (In-Memory Mode)
- Student 1: `aarav@kletech.ac.in` / `Password@123`
- Student 2: `priya@kletech.ac.in` / `Password@123`
- Recruiter: `recruiter@techcorp.com` / `Password@123`
- Admin: `admin@kletech.ac.in` / `Password@123`
