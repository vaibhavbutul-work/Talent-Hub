# Talent Hub — Security Validation Report (Lab 7, Stage 1)

## 1. Tool Summary (Before Correction)

- **Semgrep (`semgrep scan --config auto .`):**
  - Codebase findings (`db/` + `src/`): **27 findings** (`23` in `db/seed.sql`, `1` in `src/app.js`, `1` in `src/config/db.js`, `2` in `src/controllers/offers.controller.js`).
  - Note: Re-running with `--json` after `reports/semgrep-before.txt` was created reported **50 total findings** because Semgrep also scanned the 23 bcrypt hash lines echoed inside `reports/semgrep-before.txt`.
- **npm audit (`npm audit > reports/npm-audit-frozen.txt`):**
  - **2 moderate severity vulnerabilities** (`minimatch` `7.0.0 - 11.0.7` via devDependency `nodemon >=3.1.12`: `GHSA-g3hv-75wg-m249`, `GHSA-c859-jr93-m5j4`).
  - Production dependencies (`bcrypt`, `dotenv`, `express`, `jsonwebtoken`, `pg`): **0 vulnerabilities**.

---

## 2. Validation Record Table

| Vulnerability category | Finding and code location | Severity | Validation evidence | Status |
| :--- | :--- | :--- | :--- | :--- |
| **V1b – Object-Level Authorization (IDOR)** | `GET /api/eligibility/:studentId/:jobId` accepts any `studentId` without checking `req.user.studentId` or role (`src/controllers/eligibility.controller.js:5-13`, `src/routes/eligibility.routes.js:6`). | **High** | Executed `security-tests/test-idor-eligibility.js` (`reports/security-evidence/test-idor-eligibility.txt`): `student1@example.com` (`studentId=1`) requested `/api/eligibility/4/1` and received `200` with `{"eligible":false,"reasons":["CGPA 6.85 is below minimum required 7.50"]}`. | **CONFIRMED** |
| **V3 – Sensitive Data Exposure** | `GET /api/students/search` returns `phone` and internal `user_id` for all matching students (`src/repositories/students.repository.js:37`). | **Medium** | Executed `security-tests/test-excess-data.js` (`reports/security-evidence/test-excess-data.txt`): `recruiter1@example.com` received fields `id, user_id, name, email, roll_number, branch, cgpa, graduation_year, phone`. | **CONFIRMED** |
| **Other – Disabled TLS Verification** | `rejectUnauthorized: false` disables PostgreSQL TLS certificate verification (`src/config/db.js:6-8`). | **Medium** | Flagged by Semgrep (`bypass-tls-verification` in `reports/semgrep-before.json`) and confirmed by code inspection of `src/config/db.js:6-8`. | **CONFIRMED** |
| **Other – DevDependency CVE** | `nodemon` depends on vulnerable `minimatch` (`package.json:24`, `reports/npm-audit-frozen.txt`). | **Moderate** | `nodemon` is a `devDependency` only and is not executed in production (`npm audit`). Fix requires breaking downgrade (`nodemon@3.1.11`). | **ACCEPTED RISK** |
| **V1a – RBAC** | Role enforcement on `POST /api/jobs` and `GET /api/students/search` (`src/routes/jobs.routes.js:6`, `src/routes/students.routes.js:6`). | **N/A (Control Verified)** | Executed `security-tests/test-rbac.js` (`reports/security-evidence/test-rbac.txt`): `student1` received `403` on `POST /api/jobs`. | **Verified Mitigated** |
| **V4 – Predictable Identifiers** | Sequential offer IDs on `GET /api/offers/:id/download`, guarded by ownership check (`src/controllers/offers.controller.js:29-33`). | **N/A (Control Verified)** | Executed `security-tests/test-rbac.js`: `student1` requesting `/api/offers/2/download` received `403 {"error":"Forbidden: you do not own this offer letter"}`. | **Verified Mitigated** |

*(Additional checks verified by code inspection: `JWT_SECRET` is read from `process.env.JWT_SECRET` without hardcoded fallback in `src/controllers/auth.controller.js:68` and `src/middleware/auth.js:15`; login returns identical `401 Invalid email or password` for unknown email and wrong password in `src/controllers/auth.controller.js:52,57`; 500 handler in `src/app.js:34-38` does not leak stack traces or SQL errors; all repository queries use parameterized `$1`, `$2` placeholders.)*

---

## 3. False Positives

1. **Path Traversal in `src/controllers/offers.controller.js:35` (`express-path-join-resolve-traversal`, `path-join-resolve-traversal`):**
   - **Reason:** `offer.file_path` is fetched from the `offer_letters` PostgreSQL table via `offersRepo.findById(offerId)` where `offerId` is validated as a positive integer (`Number.isInteger(offerId)` on line 20). No request input can reach `file_path`, and `security-tests/test-path-traversal.js` confirmed `GET /api/offers/..%2F..%2F.env/download` returns `400 {"error":"Invalid offer id"}`.
2. **Missing CSRF Middleware in `src/app.js:10` (`express-check-csurf-middleware-usage`):**
   - **Reason:** The API does not use cookies or server-side sessions. Authentication relies strictly on stateless `Authorization: Bearer <token>` headers (`src/middleware/auth.js:4-9`), which browsers do not attach automatically to cross-site requests.
3. **Hardcoded bcrypt Hashes in `db/seed.sql:6-34` (23 findings of `detected-bcrypt-hash`):**
   - **Reason:** These are intentionally seeded dummy test hashes (`TestPass@123`) for fake lab accounts (`admin1@example.com`, `recruiter1..2@example.com`, `student1..20@example.com`), documented as test-only in `README.md`.

---

## 4. Privacy, Licensing, and Accountability Review

- **Data Privacy (DPDPA 2023):**
  - Under India's **Digital Personal Data Protection Act (DPDPA) 2023** (data minimization and purpose limitation principles), personal data processed for a specific purpose should be limited to what is necessary.
  - **Affected fields:** `phone` (and `user_id` / `email` / `cgpa`) exposed in bulk by `GET /api/students/search` (`src/repositories/students.repository.js:37`), and `cgpa` / `branch` leaked to unauthorized peers via `GET /api/eligibility/:studentId/:jobId` (`src/controllers/eligibility.controller.js:12`). Recruiters searching candidates by branch and CGPA do not need bulk personal `phone` numbers at the search stage, and students must not be able to read another student's CGPA/eligibility.
- **Software Licensing:**
  - Summary from `npx license-checker --summary` (`reports/license-summary.txt`):
    - `MIT`: 125
    - `ISC`: 13
    - `BSD-3-Clause`: 2
    - `BSD-2-Clause`: 1
    - `Apache-2.0`: 1
    - `BlueOak-1.0.0`: 1
  - All inspected npm dependencies use permissive open-source licenses with no copyleft/GPL conflicts. **Note:** `license-checker` only inspects npm package metadata and does **not** cover manually copied or AI-generated code snippets.
- **Developer Accountability:**
  - All AI-assisted security findings, Semgrep outputs, and test evidence were reviewed by the developer. Before applying Stage 2 corrections, the developer must confirm:
    1. Every selected fix preserves existing API contracts and passes `npm test` regression checks.
    2. Object-level authorization on `GET /api/eligibility/:studentId/:jobId` allows `student` self-checks plus `recruiter`/`admin` access without breaking `tests/app.test.js`.
    3. Removing `phone` and `user_id` from `GET /api/students/search` does not break any required recruiter workflow.

---

## 5. Proposed Corrections (Selected Findings — Not Applied Yet)

### Correction 1 (Selected): V1b IDOR — Enforce Object-Level Ownership on Eligibility Check
- **Location:** `src/controllers/eligibility.controller.js`
- **Plain-English Explanation:** Before calling `eligibilityService.checkEligibility(studentId, jobId)`, verify that if the authenticated user has role `student`, their `req.user.studentId` matches the requested `studentId` (while `recruiter` and `admin` remain allowed to check any student). Return `403 Forbidden` if a student queries another student's ID.
- **Before (`src/controllers/eligibility.controller.js:11-14`):**
```js
    const result = await eligibilityService.checkEligibility(studentId, jobId);
    return res.status(200).json(result);
```
- **After:**
```js
    const isOwner = req.user.role === 'student' && req.user.studentId === studentId;
    const isPrivileged = req.user.role === 'recruiter' || req.user.role === 'admin';
    if (!isOwner && !isPrivileged) {
      return res.status(403).json({ error: 'Forbidden: cannot check another student eligibility' });
    }

    const result = await eligibilityService.checkEligibility(studentId, jobId);
    return res.status(200).json(result);
```
- **What this does not affect:** Does not change the `200` response shape (`{ eligible, reasons }`), `400` validation, `404` handling, or recruiter/admin eligibility lookups.

### Correction 2 (Selected): V3 Sensitive Data Exposure — Remove Excess PII from Student Search
- **Location:** `src/repositories/students.repository.js`
- **Plain-English Explanation:** Remove `s.phone` and `s.user_id` from the `SELECT` projection in `searchStudents` so `GET /api/students/search` returns only the academic and placement fields needed by recruiters (`id`, `name`, `email`, `roll_number`, `branch`, `cgpa`, `graduation_year`).
- **Before (`src/repositories/students.repository.js:36-41`):**
```js
  const result = await pool.query(
    `SELECT s.id, s.user_id, u.name, u.email, s.roll_number, s.branch, s.cgpa, s.graduation_year, s.phone
     FROM students s
     JOIN users u ON u.id = s.user_id
     ${whereClause}
     ORDER BY s.cgpa DESC, s.id ASC`,
    params
  );
```
- **After:**
```js
  const result = await pool.query(
    `SELECT s.id, u.name, u.email, s.roll_number, s.branch, s.cgpa, s.graduation_year
     FROM students s
     JOIN users u ON u.id = s.user_id
     ${whereClause}
     ORDER BY s.cgpa DESC, s.id ASC`,
    params
  );
```
- **What this does not affect:** Does not affect `GET /api/students/me` (where a student views their own `phone` and profile), nor does it change search filtering (`branch`, `minCgpa`) or parameterized query behavior.

### Correction 3 (Optional / Selected): Enable TLS Certificate Verification in `src/config/db.js`
- **Location:** `src/config/db.js`
- **Plain-English Explanation:** Set `ssl: { rejectUnauthorized: true }` (or `ssl: true`) so the PostgreSQL client verifies Neon's TLS certificate against trusted CAs instead of bypassing verification.
- **Before (`src/config/db.js:4-9`):**
```js
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});
```
- **After:**
```js
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: true,
  },
});
```
- **What this does not affect:** Does not affect SQL queries, pooling behavior, or Neon connectivity (Neon uses publicly trusted CA certificates).
