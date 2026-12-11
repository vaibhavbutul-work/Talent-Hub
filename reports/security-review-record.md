# Laboratory 7 – Security Review Record (REV): Talent Hub

## 1. Automated Analysis Summary (Semgrep & npm audit)

### Semgrep Counts (Before vs. After Scoped)
- **Before (`reports/semgrep-before.txt`):** **27 findings**
  - `db/seed.sql` (lines 6, 10, 11, 15–34): **23 findings** — `generic.secrets.security.detected-bcrypt-hash.detected-bcrypt-hash`
  - `src/app.js:10`: **1 finding** — `javascript.express.security.audit.express-check-csurf-middleware-usage.express-check-csurf-middleware-usage`
  - `src/config/db.js:6-8`: **1 finding** — `problem-based-packs.insecure-transport.js-node.bypass-tls-verification.bypass-tls-verification`
  - `src/controllers/offers.controller.js:35`: **2 findings** — `javascript.express.security.audit.express-path-join-resolve-traversal.express-path-join-resolve-traversal` and `javascript.lang.security.audit.path-traversal.path-join-resolve-traversal.path-join-resolve-traversal`
- **After Scoped (`reports/semgrep-after-scoped.txt` / `reports/semgrep-after-scoped.json`):** **26 findings**
  - `db/seed.sql` (lines 6, 10, 11, 15–34): **23 findings** — `generic.secrets.security.detected-bcrypt-hash.detected-bcrypt-hash`
  - `src/app.js:10`: **1 finding** — `javascript.express.security.audit.express-check-csurf-middleware-usage.express-check-csurf-middleware-usage`
  - `src/controllers/offers.controller.js:35`: **2 findings** — `javascript.express.security.audit.express-path-join-resolve-traversal.express-path-join-resolve-traversal` and `javascript.lang.security.audit.path-traversal.path-join-resolve-traversal.path-join-resolve-traversal`
- **Removed (1 finding):** `src/config/db.js:6-8` (`bypass-tls-verification`) was resolved and no longer appears.

### npm audit
- **Full (`reports/npm-audit-after-full.txt`):** 2 moderate severity vulnerabilities (`minimatch` `7.0.0 - 11.0.7` via devDependency `nodemon >=3.1.12`).
- **Production only (`reports/npm-audit-prod-after.txt`):** `found 0 vulnerabilities`.

---

## 2. Security Corrections & Verification Record

| Vulnerability | Code File Changed | Before Evidence File | After Evidence File | Verification Result |
| :--- | :--- | :--- | :--- | :--- |
| **V1b – IDOR on Eligibility** | `src/controllers/eligibility.controller.js` | `reports/security-evidence/test-idor-eligibility.txt` (`Status: 200` for `student1` querying `studentId=4`) | `reports/security-evidence/idor-after.txt` (`Status: 403` for `student1` querying `studentId=4`; `Status: 200` for `student4` querying `studentId=4`) and `reports/security-evidence/idor-own-after.txt` (`Status: 200` for `student1` querying `studentId=1`) | **PASS** — Cross-student access blocked (`403`); own-student eligibility check preserved (`200`). |
| **V3 – Excess Personal Data in Search** | `src/repositories/students.repository.js` | `reports/security-evidence/test-excess-data.txt` (`Status: 200`; fields: `id, user_id, name, email, roll_number, branch, cgpa, graduation_year, phone`) | `reports/security-evidence/excess-data-after.txt` (`Status: 200`; keys: `branch, cgpa, email, graduation_year, id, name, roll_number`) | **PASS** — `phone` and `user_id` removed from `GET /api/students/search`. |
| **Other – Disabled TLS Verification** | `src/config/db.js` | `reports/semgrep-before.txt` (`bypass-tls-verification` at `src/config/db.js:6-8`) | `reports/semgrep-after-scoped.txt` (`0` TLS findings) and `npm test` (`8/8` passing against Neon) | **PASS** — `rejectUnauthorized: true` active; Semgrep finding cleared. |

### Regression Testing (`npm test`)
- Command: `node --test tests/*.test.js`
- Result: **8 passed, 0 failed, 0 skipped** (`duration_ms: 10933.3621`).

---

## 3. Remaining Findings & Status

| Finding | Location | Status | Reference |
| :--- | :--- | :--- | :--- |
| Missing CSRF middleware (`express-check-csurf-middleware-usage`) | `src/app.js:10` | **Reviewed** (not exploitable in current design; stateless Bearer JWT, no cookies) | `reports/semgrep-remaining-review.md` |
| Path traversal on `path.resolve` (`express-path-join-resolve-traversal`, `path-join-resolve-traversal`) | `src/controllers/offers.controller.js:35` | **Reviewed** (not exploitable in current design; `offer.file_path` comes from DB via integer ID) | `reports/semgrep-remaining-review.md` |
| Dummy bcrypt hashes (`detected-bcrypt-hash`, 23 lines) | `db/seed.sql:6-34` | **Reviewed** (test-only seed hashes documented in `README.md`) | `reports/security-validation.md` |
| `minimatch` ReDoS / escape advisories (`GHSA-g3hv-75wg-m249`, `GHSA-c859-jr93-m5j4` via `nodemon`) | `package.json` (`devDependencies`) | **Accepted** (dev-only dependency; `npm audit --omit=dev` has 0 vulnerabilities) | `reports/accepted-risks.md` |

---

## 4. Privacy, Licensing, and Accountability

- **Data Privacy (DPDPA 2023):**
  - Even after removing `phone` and `user_id`, `GET /api/students/search` returns `name`, `email`, `roll_number`, `branch`, `cgpa`, and `graduation_year` to authenticated recruiters (`reports/security-evidence/excess-data-after.txt`). Under India's Digital Personal Data Protection Act (DPDPA) 2023 (data minimization and purpose limitation), exposing `email` and `roll_number` in bulk search responses should be evaluated to confirm whether recruiters need direct contact emails before shortlisting.
- **Software Licensing (`reports/license-summary.txt`):**
  - Summary from `npx license-checker --summary`: `MIT: 125`, `ISC: 13`, `BSD-3-Clause: 2`, `BSD-2-Clause: 1`, `Apache-2.0: 1`, `BlueOak-1.0.0: 1`.
  - Note: `license-checker` inspects npm package metadata only and does not cover manually copied or AI-generated code.
- **Developer Accountability:**
  - All AI-generated code, Semgrep outputs, and security test results were reviewed by the developer, who must confirm that all corrections preserve intended functionality and meet lab requirements before final sign-off.
  - **Reviewer Name:** ___________________________
  - **Review Date:** ___________________________

---

## 5. Deviations from the Approved Spec

1. **`GET /api/eligibility/:studentId/:jobId`**
   - *Original spec wording:* `GET /api/eligibility/:studentId/:jobId` returns `{ eligible: true/false, reasons: [...] }` for any logged-in user without role/ownership restriction.
   - *New behavior:* `student` users may only query their own `req.user.studentId` (`403` otherwise); `recruiter` and `admin` may query any `studentId`.
2. **`GET /api/students/search`**
   - *Original spec / initial implementation:* Returned `s.user_id` and `s.phone` in addition to academic fields.
   - *New behavior:* Returns only `id`, `name`, `email`, `roll_number`, `branch`, `cgpa`, and `graduation_year` (`phone` and `user_id` omitted).
3. **`src/config/db.js`**
   - *Original spec wording:* `config/db.js (pg Pool using DATABASE_URL, ssl: { rejectUnauthorized: false })`
   - *New behavior:* Uses `ssl: { rejectUnauthorized: true }`.

---

## 6. Change 4: Frontend (added after backend review)

- **Files added:**
  - `frontend/index.html`
  - `frontend/styles.css`
  - `frontend/app.js`
- **Single `src/app.js` change (exact lines):**
  - Line 1: `const path = require('path');`
  - Line 15: `app.use(express.static(path.join(__dirname, '..', 'frontend')));` (placed before API routes)
- **Step 1 XSS & unsafe-code search (`reports/frontend-security-search.txt`):**
  - `findstr` for `innerHTML`, `insertAdjacentHTML`, `outerHTML`, `document.write`, `eval`, `new Function` in `frontend/*.js` and `frontend/*.html`: **0 matches**.
  - `findstr` for `localStorage`, `sessionStorage`, `console.log` in `frontend/*.js`: **1 comment-only match** (`frontend\app.js:1:// In-memory session state only (no localStorage or sessionStorage)`).
- **Browser test status (`reports/frontend-browser-test.md`):**
  - Executed in browser against `http://localhost:3000/`: student1 login, profile, own eligibility (`200`), offer download (`offer-student1-job1.txt`), logout, recruiter1 login, student search (`200`), job creation (`201`), and logout all completed.
- **Semgrep result & limit (`reports/semgrep-frontend.txt`):**
  - `semgrep scan --config auto frontend\` reported **0 findings** across 3 files (`214` rules run).
  - **Limitation:** Semgrep's `auto` ruleset checks known static AST/pattern rules only; it did not specifically audit all custom DOM sink/source data flows (`insertAdjacentHTML`, `outerHTML`, `document.write`, `new Function`) or in-memory-only token storage rules, which were verified separately via `findstr` and manual code review.

---

## 7. Final Review Decision

| Review Item | Result / Evidence |
| :--- | :--- |
| **Regression testing** | **PASS** (`8/8` tests passing in `tests/app.test.js`) |
| **Final decision** | **PENDING DEVELOPER APPROVAL** |
| **Reviewer / Date** | ___________________________ / ___________________________ |
