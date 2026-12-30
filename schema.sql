-- ============================================================
-- Career Guidance and Information Portal (CGIP)
-- Normalized 6-Table Relational Schema (MySQL 8.0 / MariaDB)
-- Alva's Institute of Engineering & Technology (AIET), Moodbidri
-- Department of IoT & Cyber Security including Block Chain (ICB)
-- Academic Year: 2026-2027
-- ============================================================

CREATE DATABASE IF NOT EXISTS cgip_portal
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE cgip_portal;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(60) NOT NULL,
  username VARCHAR(40) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  email VARCHAR(80),
  type TINYINT(1) NOT NULL DEFAULT 3 COMMENT '1=Admin, 2=Staff, 3=Student',
  branch VARCHAR(60) DEFAULT 'ICB',
  cgpa DECIMAL(4,2) DEFAULT NULL,
  semester TINYINT DEFAULT 7,
  date_created DATE DEFAULT (CURRENT_DATE)
);

CREATE TABLE aptitude_tests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  syllabus VARCHAR(180),
  category VARCHAR(40) NOT NULL,
  duration_mins INT NOT NULL,
  total_marks INT NOT NULL,
  test_date DATE NOT NULL,
  status TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1=Active, 2=Upcoming, 0=Closed',
  created_by INT,
  date_created DATE DEFAULT (CURRENT_DATE),
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE courses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  course_name VARCHAR(100) NOT NULL,
  provider VARCHAR(80),
  domain VARCHAR(60),
  duration VARCHAR(30),
  mode VARCHAR(20) DEFAULT 'Online',
  eligibility VARCHAR(120),
  deadline DATE,
  apply_link VARCHAR(150),
  created_by INT,
  date_created DATE DEFAULT (CURRENT_DATE),
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE scholarship_alerts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  provider VARCHAR(80),
  eligibility VARCHAR(120),
  amount VARCHAR(40),
  deadline DATE NOT NULL,
  status TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1=Open, 2=Closing, 0=Closed',
  created_by INT,
  date_created DATE DEFAULT (CURRENT_DATE),
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE placements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  company_name VARCHAR(80) NOT NULL,
  role VARCHAR(80) NOT NULL,
  package_lpa VARCHAR(30),
  eligibility VARCHAR(120),
  min_cgpa DECIMAL(4,2) DEFAULT 6.00,
  drive_type ENUM('On-Campus', 'Off-Campus') DEFAULT 'On-Campus',
  drive_date DATE NOT NULL,
  status TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1=Open, 2=Upcoming, 0=Completed',
  created_by INT,
  date_created DATE DEFAULT (CURRENT_DATE),
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE registrations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ref_code VARCHAR(30) NOT NULL UNIQUE,
  user_id INT NOT NULL,
  opportunity_type VARCHAR(30) NOT NULL,
  opportunity_id INT NOT NULL,
  opportunity_title VARCHAR(120),
  status VARCHAR(25) NOT NULL DEFAULT 'Registered',
  date_created DATE DEFAULT (CURRENT_DATE),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Example Query: Retrieve open scholarships ordered by earliest deadline
SELECT title, provider, amount, deadline
FROM scholarship_alerts
WHERE status IN (1, 2) AND deadline >= CURDATE()
ORDER BY deadline ASC;
