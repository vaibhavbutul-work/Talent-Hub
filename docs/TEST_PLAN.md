# Talent Hub – Test Plan

| Test ID | Feature | Steps | Expected Result | Actual Result | Pass/Fail |
| :--- | :--- | :--- | :--- | :--- | :--- |
| TC-01 | Health Check | Send `GET /health` without auth token | `200 OK` with `{"status":"ok"}` | `200 OK` with `{"status":"ok"}` | Pass |
| TC-02 | Unauthenticated Access | Send `GET /api/jobs` without `Authorization` header | `401 Unauthorized` | `401 Unauthorized` | Pass |
| TC-03 | Student Registration | Send `POST /api/auth/register` with `role: "student"`, then with `role: "admin"` | `201 Created` for student (no `password_hash`); `403 Forbidden` for admin | `201 Created` for student (no `password_hash`); `403 Forbidden` for admin | Pass |
| TC-04 | User Login | Send `POST /api/auth/login` with valid credentials, then with wrong password | `200 OK` with JWT + user info; `401 Unauthorized` on wrong password | `200 OK` with JWT + user info; `401 Unauthorized` on wrong password | Pass |
| TC-05 | Role-Based Access (Jobs) | Student calls `POST /api/jobs`; Recruiter calls `POST /api/jobs` | `403 Forbidden` for student; `201 Created` for recruiter | `403 Forbidden` for student; `201 Created` for recruiter | Pass |
| TC-06 | Eligibility Check | Call `GET /api/eligibility/1/1` (eligible) and `GET /api/eligibility/4/1` (ineligible) | `200 OK` with `eligible: true` and `eligible: false` + `reasons` | `200 OK` with `eligible: true` and `eligible: false` + `reasons` | Pass |
| TC-07 | Student Search | Recruiter calls `GET /api/students/search?branch=CSE&minCgpa=7.5` | `200 OK` with matching CSE students having `cgpa >= 7.5` | `200 OK` with matching CSE students (`cgpa >= 7.5`) | Pass |
| TC-08 | Offer Letter Download | Student 1 calls `GET /api/offers/mine` and `GET /api/offers/1/download` | `200 OK` listing offer and downloading offer letter file content | `200 OK` listing offer and downloading offer letter content | Pass |
