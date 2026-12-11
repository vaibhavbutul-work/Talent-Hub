-- ALL DATA IN THIS FILE IS FAKE / DUMMY DATA FOR TESTING ONLY.
-- Plaintext dummy password for all accounts (see README.md): TestPass@123

-- 1 Admin (id = 1)
INSERT INTO users (name, email, password_hash, role) VALUES
  ('Admin User', 'admin1@example.com', '$2b$10$dRLdi.z8rgt11fRpA/qLBOsEuJg2dZLYH4uw7YoogSKU8KRzVZOru', 'admin');

-- 2 Recruiters (id = 2, 3)
INSERT INTO users (name, email, password_hash, role) VALUES
  ('Recruiter One', 'recruiter1@example.com', '$2b$10$dRLdi.z8rgt11fRpA/qLBOsEuJg2dZLYH4uw7YoogSKU8KRzVZOru', 'recruiter'),
  ('Recruiter Two', 'recruiter2@example.com', '$2b$10$dRLdi.z8rgt11fRpA/qLBOsEuJg2dZLYH4uw7YoogSKU8KRzVZOru', 'recruiter');

-- 20 Students (id = 4..23)
INSERT INTO users (name, email, password_hash, role) VALUES
  ('Student One', 'student1@example.com', '$2b$10$dRLdi.z8rgt11fRpA/qLBOsEuJg2dZLYH4uw7YoogSKU8KRzVZOru', 'student'),
  ('Student Two', 'student2@example.com', '$2b$10$dRLdi.z8rgt11fRpA/qLBOsEuJg2dZLYH4uw7YoogSKU8KRzVZOru', 'student'),
  ('Student Three', 'student3@example.com', '$2b$10$dRLdi.z8rgt11fRpA/qLBOsEuJg2dZLYH4uw7YoogSKU8KRzVZOru', 'student'),
  ('Student Four', 'student4@example.com', '$2b$10$dRLdi.z8rgt11fRpA/qLBOsEuJg2dZLYH4uw7YoogSKU8KRzVZOru', 'student'),
  ('Student Five', 'student5@example.com', '$2b$10$dRLdi.z8rgt11fRpA/qLBOsEuJg2dZLYH4uw7YoogSKU8KRzVZOru', 'student'),
  ('Student Six', 'student6@example.com', '$2b$10$dRLdi.z8rgt11fRpA/qLBOsEuJg2dZLYH4uw7YoogSKU8KRzVZOru', 'student'),
  ('Student Seven', 'student7@example.com', '$2b$10$dRLdi.z8rgt11fRpA/qLBOsEuJg2dZLYH4uw7YoogSKU8KRzVZOru', 'student'),
  ('Student Eight', 'student8@example.com', '$2b$10$dRLdi.z8rgt11fRpA/qLBOsEuJg2dZLYH4uw7YoogSKU8KRzVZOru', 'student'),
  ('Student Nine', 'student9@example.com', '$2b$10$dRLdi.z8rgt11fRpA/qLBOsEuJg2dZLYH4uw7YoogSKU8KRzVZOru', 'student'),
  ('Student Ten', 'student10@example.com', '$2b$10$dRLdi.z8rgt11fRpA/qLBOsEuJg2dZLYH4uw7YoogSKU8KRzVZOru', 'student'),
  ('Student Eleven', 'student11@example.com', '$2b$10$dRLdi.z8rgt11fRpA/qLBOsEuJg2dZLYH4uw7YoogSKU8KRzVZOru', 'student'),
  ('Student Twelve', 'student12@example.com', '$2b$10$dRLdi.z8rgt11fRpA/qLBOsEuJg2dZLYH4uw7YoogSKU8KRzVZOru', 'student'),
  ('Student Thirteen', 'student13@example.com', '$2b$10$dRLdi.z8rgt11fRpA/qLBOsEuJg2dZLYH4uw7YoogSKU8KRzVZOru', 'student'),
  ('Student Fourteen', 'student14@example.com', '$2b$10$dRLdi.z8rgt11fRpA/qLBOsEuJg2dZLYH4uw7YoogSKU8KRzVZOru', 'student'),
  ('Student Fifteen', 'student15@example.com', '$2b$10$dRLdi.z8rgt11fRpA/qLBOsEuJg2dZLYH4uw7YoogSKU8KRzVZOru', 'student'),
  ('Student Sixteen', 'student16@example.com', '$2b$10$dRLdi.z8rgt11fRpA/qLBOsEuJg2dZLYH4uw7YoogSKU8KRzVZOru', 'student'),
  ('Student Seventeen', 'student17@example.com', '$2b$10$dRLdi.z8rgt11fRpA/qLBOsEuJg2dZLYH4uw7YoogSKU8KRzVZOru', 'student'),
  ('Student Eighteen', 'student18@example.com', '$2b$10$dRLdi.z8rgt11fRpA/qLBOsEuJg2dZLYH4uw7YoogSKU8KRzVZOru', 'student'),
  ('Student Nineteen', 'student19@example.com', '$2b$10$dRLdi.z8rgt11fRpA/qLBOsEuJg2dZLYH4uw7YoogSKU8KRzVZOru', 'student'),
  ('Student Twenty', 'student20@example.com', '$2b$10$dRLdi.z8rgt11fRpA/qLBOsEuJg2dZLYH4uw7YoogSKU8KRzVZOru', 'student');

-- 20 Student profiles across CSE, ECE, ME, CIVIL (5 each)
INSERT INTO students (user_id, roll_number, branch, cgpa, graduation_year, phone) VALUES
  (4,  'TH2027CSE001', 'CSE',   8.80, 2027, '555-0101'),
  (5,  'TH2027CSE002', 'CSE',   8.15, 2027, '555-0102'),
  (6,  'TH2027CSE003', 'CSE',   7.60, 2027, '555-0103'),
  (7,  'TH2027CSE004', 'CSE',   6.85, 2027, '555-0104'),
  (8,  'TH2027CSE005', 'CSE',   9.10, 2027, '555-0105'),
  (9,  'TH2027ECE001', 'ECE',   8.40, 2027, '555-0106'),
  (10, 'TH2027ECE002', 'ECE',   7.75, 2027, '555-0107'),
  (11, 'TH2027ECE003', 'ECE',   7.10, 2027, '555-0108'),
  (12, 'TH2027ECE004', 'ECE',   6.50, 2027, '555-0109'),
  (13, 'TH2027ECE005', 'ECE',   8.95, 2027, '555-0110'),
  (14, 'TH2027ME001',  'ME',    8.20, 2027, '555-0111'),
  (15, 'TH2027ME002',  'ME',    7.55, 2027, '555-0112'),
  (16, 'TH2027ME003',  'ME',    6.90, 2027, '555-0113'),
  (17, 'TH2027ME004',  'ME',    8.60, 2027, '555-0114'),
  (18, 'TH2027ME005',  'ME',    7.25, 2027, '555-0115'),
  (19, 'TH2027CIV001', 'CIVIL', 8.05, 2027, '555-0116'),
  (20, 'TH2027CIV002', 'CIVIL', 7.45, 2027, '555-0117'),
  (21, 'TH2027CIV003', 'CIVIL', 6.75, 2027, '555-0118'),
  (22, 'TH2027CIV004', 'CIVIL', 8.35, 2027, '555-0119'),
  (23, 'TH2027CIV005', 'CIVIL', 7.80, 2027, '555-0120');

-- 6 Jobs with different min_cgpa and eligible_branches
INSERT INTO jobs (title, company, description, min_cgpa, eligible_branches, deadline, created_by) VALUES
  ('Software Engineer Intern', 'AlphaTech', 'Backend Node.js internship.', 7.50, ARRAY['CSE', 'ECE'], '2027-03-01', 2),
  ('Full Stack Developer', 'BetaCloud', 'Web platform development role.', 8.00, ARRAY['CSE'], '2027-03-15', 2),
  ('Embedded Systems Engineer', 'GammaChips', 'Firmware and hardware role.', 7.00, ARRAY['ECE', 'CSE'], '2027-03-20', 3),
  ('Mechanical Design Engineer', 'DeltaMotors', 'CAD and thermal systems.', 7.20, ARRAY['ME'], '2027-04-01', 3),
  ('Structural Analyst', 'EpsilonInfra', 'Bridge and structural modeling.', 7.50, ARRAY['CIVIL'], '2027-04-10', 2),
  ('Graduate Engineer Trainee', 'OmegaCorp', 'Cross-disciplinary rotational program.', 6.80, ARRAY['CSE', 'ECE', 'ME', 'CIVIL'], '2027-04-30', 3);

-- 3 Offer letters for different students (student ids 1, 6, 11)
INSERT INTO offer_letters (student_id, job_id, filename, file_path) VALUES
  (1, 1, 'offer-student1-job1.txt', 'storage/offers/offer-student1-job1.txt'),
  (6, 3, 'offer-student6-job3.txt', 'storage/offers/offer-student6-job3.txt'),
  (11, 4, 'offer-student11-job4.txt', 'storage/offers/offer-student11-job4.txt');
