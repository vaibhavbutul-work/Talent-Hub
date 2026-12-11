# Remaining Semgrep Findings Review (`src/`)

## 1. Missing CSRF Middleware (`src/app.js:10`)
- **Rule & Location:** `javascript.express.security.audit.express-check-csurf-middleware-usage.express-check-csurf-middleware-usage` at `src/app.js:10`.
- **Exact Code:** `const app = express();`
- **Source & Reachability:** The Express application mounts JSON API routes (`/api/auth`, `/api/students`, `/api/jobs`, `/api/eligibility`, `/api/offers`) and does not mount `cookie-parser`, `express-session`, or any cookie-based authentication. Protected routes read `req.headers.authorization` (`Authorization: Bearer <token>`) in `src/middleware/auth.js:4-9`. No browser cookie or ambient session credential is used on any request.
- **Assessment:** **reviewed, not exploitable in current design** — browsers do not automatically attach custom `Authorization: Bearer` headers on cross-site requests, so classic CSRF attacks cannot forge authenticated requests against this API.

## 2. Path Traversal on `path.resolve` (`src/controllers/offers.controller.js:35`)
- **Rules & Location:** `javascript.express.security.audit.express-path-join-resolve-traversal.express-path-join-resolve-traversal` and `javascript.lang.security.audit.path-traversal.path-join-resolve-traversal.path-join-resolve-traversal` at `src/controllers/offers.controller.js:35`.
- **Exact Code:** `const resolvedPath = path.resolve(process.cwd(), offer.file_path);`
- **Source & Reachability:** `offer` is retrieved from PostgreSQL via `offersRepo.findById(offerId)` (`src/repositories/offers.repository.js:15-18`), where `offerId` is validated as a positive integer (`Number.isInteger(offerId) && offerId > 0` in `src/controllers/offers.controller.js:20`). No HTTP endpoint accepts `file_path` from `req.body`, `req.query`, or `req.params`; the only values in `offer_letters.file_path` are inserted by `db/seed.sql` (`storage/offers/offer-student1-job1.txt`, etc.). An attempt to pass `..%2F..%2F.env` as `:id` is rejected with `400 {"error":"Invalid offer id"}` (`reports/security-evidence/test-path-traversal.txt`).
- **Assessment:** **reviewed, not exploitable in current design** — no HTTP request input can reach `offer.file_path`.
