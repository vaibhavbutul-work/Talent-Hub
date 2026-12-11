# Assumptions

Where the specification left details open, the following reasonable choices were made:

1. **Public registration (`POST /api/auth/register`)**: Creates both the `users` row (with `role = 'student'`) and the matching `students` row in a single database transaction (`BEGIN` / `COMMIT` / `ROLLBACK`), requiring `name`, `email`, `password` (min 8 chars), `rollNumber`, `branch` (`CSE`, `ECE`, `ME`, `CIVIL`), `cgpa` (`0`–`10`), `graduationYear`, and `phone`.
2. **JWT Payload**: Tokens expire in `8h` and include `{ id, role, studentId }` (`studentId` is `null` for `admin` and `recruiter` accounts).
3. **Offer Letter Download (`GET /api/offers/:id/download`)**: Enforces ownership so only the owning student (`req.user.studentId === offer.student_id`) or an `admin` can download the file, returning `403` otherwise.
4. **Seeded Offer Letter Files**: `scripts/init-db.js` creates 3 dummy `.txt` offer letter files under `storage/offers/` matching the 3 seeded `offer_letters` rows so `GET /api/offers/:id/download` works immediately after `npm run db:init`.
5. **Student Search Filters (`GET /api/students/search`)**: Both `branch` and `minCgpa` are optional query parameters; if omitted, all seeded students are returned ordered by `cgpa DESC`.
6. **Eligibility Endpoint (`GET /api/eligibility/:studentId/:jobId`)**: Any authenticated user can query eligibility for a `(studentId, jobId)` pair as written in the API spec; object-level ownership restrictions on this endpoint are left for the separate security review phase.
