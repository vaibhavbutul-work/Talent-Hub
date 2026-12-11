# Laboratory 7 – AI-Assisted Security Review: TalentHub

**Institution:** KLE Technological University | AI-Assisted Software Development  
**Application:** TalentHub (Node.js / Express 5 / PostgreSQL with In-Memory Fallback)  
**Review Date:** 2026-12-11  

---

## Part A – Security Analysis and Review

### A1. Automated Security Analysis

| Tool | Purpose | Command | Observed Result |
| :--- | :--- | :--- | :--- |
| **Semgrep** | Source code security analysis | `semgrep scan --config auto .` | Not installed in local Windows environment (`semgrep` command not recognized). Manual + AI-assisted static review performed across all `src/` modules. |
| **npm audit** | Dependency vulnerability analysis (all deps) | `npm audit` | **2 moderate severity vulnerabilities** in `minimatch` (`7.0.0 - 11.0.7`) via devDependency `nodemon` (`>=3.1.12`): `GHSA-g3hv-75wg-m249` (ReDoS via globparts amplification) and `GHSA-c859-jr93-m5j4` (`minimatch.escape()`). |
| **npm audit (prod)** | Dependency vulnerability analysis (production only) | `npm audit --omit=dev` | **0 vulnerabilities** across production dependencies (`bcrypt`, `dotenv`, `express`, `jsonwebtoken`, `pg`). |

---

### A2. AI-Assisted Security Review & A3. Human Validation Record

All source files under `src/` were reviewed against the five target vulnerability categories from Laboratory 7 plus general security posture:

| Vulnerability Category | Finding & Code Location | Severity | Validation Evidence & Status |
| :--- | :--- | :--- | :--- |
| **V1(a) – Role-Based Access Control (RBAC)** | `src/routes/job.routes.js` (`POST /api/jobs`) and `src/routes/student.routes.js` (`GET /api/students/search`) | **Verified Mitigated** | `authorize('recruiter', 'admin')` middleware (`src/middleware/auth.js`) enforces role checks. Test `V1(a) RBAC` in `tests/app.test.js` confirmed student receives `403 Forbidden` when attempting `POST /api/jobs`, while recruiter receives `201 Created`. |
| **V1(b) – Object-Level Authorization (IDOR)** | `src/routes/eligibility.routes.js` (`GET /api/eligibility/:jobId`, `GET /api/eligibility/student/:studentId/job/:jobId`) and `src/routes/offer.routes.js` (`GET /api/offers/:token/download`) | **Verified Mitigated** | Primary eligibility route derives `studentId` directly from `req.user.studentId` (JWT session). Secondary route verifies `req.user.studentId === requestedStudentId` or privileged role (`admin`/`recruiter`). Offer download verifies `req.user.studentId === offer.student_id` or `admin`. Test `V1(b) IDOR` confirmed `403 Forbidden` on cross-student access. |
| **V3 – Sensitive Data Exposure** | `src/services/eligibility.service.js`, `src/repositories/student.repository.js` | **Verified Mitigated** | Eligibility response returns only `{ jobId, jobTitle, company, eligible, reasons, studentSummary: { branch, cgpa, backlogs } }`. Student search and lookup exclude `phone` and `personal_email` PII. Verified in `tests/app.test.js` (`phone === undefined`, `personal_email === undefined`). |
| **V4 – Predictable Identifiers** | `src/repositories/offer.repository.js`, `src/routes/offer.routes.js` | **Verified Mitigated** | Offer letters use 48-char cryptographically random hex tokens (`crypto.randomBytes(24).toString('hex')`) and UUID filenames (`offer-${crypto.randomUUID()}.txt`), plus strict token format validation (`/^[a-f0-9]{48}$/i`) and ownership verification. |
| **V5 – SQL Injection** | `src/repositories/student.repository.js`, `src/routes/student.routes.js` | **Verified Mitigated** | PostgreSQL queries use parameterized placeholders (`$1`, e.g., `WHERE branch = $1`). Route also validates `branch` against `/^[A-Z0-9_-]{2,16}$/`. Test `V5 SQL Injection` confirmed `CSE' OR '1'='1` is rejected with `400 Bad Request`. |
| **Other – DevDependency CVE & Hardening** | `package.json` (`nodemon` -> `minimatch`), `src/config/env.js`, `src/app.js` | **Low / Moderate (Dev-only)** | `minimatch` moderate advisories affect only `nodemon` (devDependency, not shipped in production). `src/app.js` disables `x-powered-by`, sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, and bounds JSON body size to `100kb`. `src/config/env.js` throws at startup if `NODE_ENV=production` and `JWT_SECRET` is unset. |

---

## Part B – Security Correction

### B1–B3. Selected Findings & Controls Applied

1. **DevDependency Vulnerability (`nodemon` / `minimatch`)**
   - **Assessment:** `npm audit` reported 2 moderate vulnerabilities in `minimatch` via `nodemon`. `npm audit fix --force` would downgrade `nodemon` to `3.1.11` (a breaking change). Since `nodemon` is strictly a development watcher and `npm audit --omit=dev` reports **0 vulnerabilities**, production runtime is unaffected.
   - **Recommendation:** Keep `nodemon` out of production deployments (`npm ci --omit=dev`) or replace `npm run dev` with Node's built-in `node --watch src/server.js` in future maintenance.
2. **Proactive Security Design Verification (Preventative Controls)**
   - **IDOR Prevention (`src/routes/eligibility.routes.js`):** Derived `studentId` from `req.user.studentId` on `GET /api/eligibility/:jobId` and enforced object-level ownership on `GET /api/eligibility/student/:studentId/job/:jobId`.
   - **SQL Injection Prevention (`src/repositories/student.repository.js`):** Used parameterized queries (`$1`) in `searchByBranch` and input allowlisting in `src/routes/student.routes.js`.

---

## Part C – Security Verification and Review

### C1. Security Verification Tests (`npm test`)

Executed `node --test tests/*.test.js` (`6/6` tests passed, `0` failed, `0` skipped):

| Test Scenario | Expected Result | Actual Result |
| :--- | :--- | :--- |
| Health check & security headers (`GET /health`) | `200 OK` with `nosniff` & `DENY` headers | **PASS** |
| Student attempts `POST /api/jobs` (V1a RBAC) | `403 Forbidden`; Recruiter gets `201 Created` | **PASS** |
| Student checks own eligibility & attempts IDOR on student 2 (V1b & V3) | `200 OK` without PII for self; `403 Forbidden` for student 2 | **PASS** |
| Offer letter token entropy & cross-student download attempt (V4) | 48-char hex token; `200 OK` for owner, `403 Forbidden` for others | **PASS** |
| Branch search with valid branch vs. `CSE' OR '1'='1` (V5 SQLi) | `200 OK` for `CSE`; `400 Bad Request` for SQLi payload | **PASS** |
| Student registration & eligibility regression flow | `201 Created` and `200 OK` eligibility check | **PASS** |

### C2. Rerun Automated Security Analysis
- `npm audit --omit=dev`: **0 vulnerabilities** in production dependencies.
- `npm audit` (including devDependencies): **2 moderate** in `minimatch` via `nodemon` (dev-only).

### C3. Regression Testing
- All 6 functional and security tests in `tests/app.test.js` pass (`duration_ms: 1093.601`), verifying login, registration, job listing/creation, eligibility calculation, student branch search, and offer-letter downloads.

### C4. Privacy, Licensing, and Accountability Review

| Review Category | Activity | Observation / Corrective Action |
| :--- | :--- | :--- |
| **Data Privacy (DPDPA 2023)** | Review student personal data handling | Sensitive fields (`phone`, `personal_email`, `password_hash`) are excluded from eligibility, job, and branch search APIs. Only academic metrics (`branch`, `cgpa`, `backlogs`) required for placement eligibility are returned (data minimization). |
| **Software Licensing** | Executed `npx --yes license-checker --summary` | Observed dependency licenses: **MIT (106), ISC (12), BSD-3-Clause (2), BSD-2-Clause (1), Apache-2.0 (1), BlueOak-1.0.0 (1)**. All are permissive open-source licenses compatible with academic/commercial distribution; no copyleft conflicts. |
| **Developer Accountability** | Confirm human review of AI-assisted code and security checks | All routes, middleware, parameterized queries, and `tests/app.test.js` security assertions were reviewed and verified via automated test execution. |

### C5. Security Review Record (REV)

| Vulnerability & Code Location | Severity | Control / Correction | Verification Result |
| :--- | :--- | :--- | :--- |
| V1(a) RBAC – `src/routes/job.routes.js` | High | `authorize('recruiter', 'admin')` middleware | **PASS** (`403` for student) |
| V1(b) IDOR – `src/routes/eligibility.routes.js` | High | Session-derived `req.user.studentId` + ownership check | **PASS** (`403` on cross-student access) |
| V3 Sensitive Data Exposure – `src/services/eligibility.service.js` | Medium | Minimized response DTO; PII excluded | **PASS** (`phone`/`personal_email` omitted) |
| V4 Predictable Identifiers – `src/repositories/offer.repository.js` | High | `crypto.randomBytes(24)` token + UUID filename + ownership check | **PASS** (`403` for non-owner) |
| V5 SQL Injection – `src/repositories/student.repository.js` | High | Parameterized query (`$1`) + branch allowlist regex | **PASS** (`400` on SQLi payload) |

### Final Review Observations

| Review Item | Result / Evidence |
| :--- | :--- |
| **Remaining security concerns** | 2 moderate advisories in dev-only `nodemon` (`minimatch`); 0 vulnerabilities in production dependencies (`npm audit --omit=dev`). Semgrep CLI not installed locally. |
| **Privacy, licensing & accountability observations** | DPDPA 2023 data minimization followed; all 123 inspected dependency packages use permissive licenses (MIT/ISC/BSD/Apache-2.0/BlueOak-1.0.0). |
| **Regression testing** | **PASS** (`6/6` tests passing in `tests/app.test.js`) |
| **Final decision** | **APPROVED** (for local/controlled deployment with `npm ci --omit=dev` and `JWT_SECRET` set in production) |
| **Reviewer / Date** | AI-Assisted Security Review / 2026-12-11 |

---

## Submission Checklist
- [x] Automated security analysis reports (`reports/npm-audit-before.txt`, `npm audit --omit=dev`)
- [x] AI-assisted security review findings (Part A2)
- [x] Human validation and prioritization (Part A3)
- [x] Security controls & corrections documented (Part B)
- [x] Security verification results (`tests/app.test.js`, 6/6 PASS)
- [x] Regression testing results (6/6 PASS)
- [x] Privacy, licensing, and accountability review (`npx license-checker --summary`)
- [x] Completed Security Review Record (REV) and Final Review Observations (Part C5)
