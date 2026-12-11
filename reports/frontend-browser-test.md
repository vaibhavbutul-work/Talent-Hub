# Frontend Browser Test Report

- **Target URL:** `http://localhost:3000/` (visited origin verified by browser host)
- **Server:** `npm run dev` (`nodemon src/app.js`)

## Test Steps and Observed Results

1. **Initial page load (`http://localhost:3000/`):**
   - **Result:** HTTP `200`. Both **Sign In** and **Student Registration** forms rendered.
2. **Login as `student1@example.com`:**
   - **Result:** Login succeeded; top bar showed `Student One (student)` with **Logout** button and banner `Signed in as student.`
3. **View profile (`My Profile`):**
   - **Result:** Displayed Student ID `1`, Name `Student One`, Email `student1@example.com`, Roll Number `TH2027CSE001`, Branch `CSE`, CGPA `8.80`, Graduation Year `2027`, Phone `555-0101`.
4. **Check own eligibility (`Check eligibility` button):**
   - **Result:** `GET /api/eligibility/1/13` returned HTTP `200` (`{"eligible":true,"reasons":[]}`); UI displayed `Eligible` on the job card.
5. **Download one offer (`My Offer Letters` → `Download`):**
   - **Result:** Triggered browser download for `offer-student1-job1.txt` without error.
6. **Student logout:**
   - **Result:** Clicking `Logout` cleared the dashboard, displayed `Signed out.`, and returned to the login/registration screen.
7. **Login as `recruiter1@example.com`:**
   - **Result:** Login succeeded; top bar showed `Recruiter One (recruiter)` with **Logout** button and banner `Signed in as recruiter.`
8. **Search students (`Student Search`):**
   - **Result:** Initially loaded 29 student rows. Filtering by `Branch = CSE` and `Minimum CGPA = 8.5` (`GET /api/students/search?branch=CSE&minCgpa=8.5`, HTTP `200`) displayed 10 matching `CSE` rows.
9. **Create a job (`Create Job Opening`):**
   - **Result:** Submitted `Browser Test Role` (`BrowserCo`, min CGPA `7.5`, deadline `2027-06-15`, branch `CSE`); `POST /api/jobs` returned HTTP `201`, banner showed `Job opening created.`, and the job appeared at the top of `All Job Openings`.
10. **Recruiter logout:**
    - **Result:** Clicking `Logout` returned to the login/registration screen with banner `Signed out.`
