# Frontend Verification Report

## 1. Static Serving Verification (`npm run dev`)
- `GET http://localhost:3000/` (`index.html`): **200 OK** (`6700` bytes)
- `GET http://localhost:3000/styles.css`: **200 OK** (`3531` bytes)
- `GET http://localhost:3000/app.js`: **200 OK** (`12791` bytes)

## 2. API Flow Verification
- **Student1 login, profile & own eligibility:**
  - `POST /api/auth/login` (`student1@example.com`): **200 OK**
  - `GET /api/students/me`: **200 OK** (`studentId=1`)
  - `GET /api/eligibility/1/1`: **200 OK** (`{"eligible":true,"reasons":[]}`)
  - In `frontend/app.js`, the "Check eligibility" button calls `/api/eligibility/${myStudentId}/${job.id}` using `myStudentId` from `/api/students/me` and provides no input to target another `studentId`.
- **Student1 offers & download:**
  - `GET /api/offers/mine`: **200 OK**
  - `GET /api/offers/1/download`: **200 OK** (`DUMMY OFFER LETTER\nStudent: Student One (TH2027CSE001)\nRole: Software Engineer Intern at AlphaTech`)
- **Recruiter1 search & create job:**
  - `GET /api/students/search?branch=CSE&minCgpa=8.5`: **200 OK** (`8` records)
  - `POST /api/jobs`: **201 Created**
- **Student1 attempting recruiter-only action:**
  - `POST /api/jobs` as `student1`: **403 Forbidden** (`{"error":"Forbidden: insufficient permissions"}`; rendered as `"Not allowed: Forbidden: insufficient permissions"` in `frontend/app.js`)
- **Logout & in-memory token:**
  - `logout()` in `frontend/app.js` sets `authToken = null`, `currentUser = null`, `myStudentId = null`, hides dashboards, and returns to `#authSection` (verified by code inspection; no `localStorage` or `sessionStorage` is used anywhere in `frontend/app.js`).
- **New student registration:**
  - `POST /api/auth/register` (full body): **201 Created**

## 3. Automated Test Suite (`npm test`)
- Command: `node --test tests/*.test.js`
- Result: **8 passed, 0 failed, 0 skipped** (`duration_ms: 10500.418`), with no changes to `tests/`.

## 4. Semgrep Scan on `frontend/`
- Command: `semgrep scan --config auto frontend\ > reports\semgrep-frontend.txt`
- Result: **0 findings** (`Ran 214 rules on 3 files: 0 findings.`).

## 5. Known Limitations
- Because the JWT is stored strictly in an in-memory JavaScript variable (`authToken`), refreshing or closing the browser tab clears the session and requires logging in again.
- Static verification of `index.html`, `styles.css`, and `app.js` plus API flows was performed via `Invoke-WebRequest` against `npm run dev` rather than a headless browser click-through.
