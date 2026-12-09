CREATE DATABASE IF NOT EXISTS student_management;
USE student_management;

CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  roll_number VARCHAR(32) NOT NULL UNIQUE,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(15) NOT NULL,
  department VARCHAR(120) NOT NULL,
  semester TINYINT NOT NULL,
  cgpa DECIMAL(4, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO students (full_name, roll_number, email, phone, department, semester, cgpa)
VALUES
  ('Aarav Menon', 'CS2026-01', 'aarav.menon@example.edu', '9876543210', 'Computer Science', 6, 8.85),
  ('Divya Ramesh', 'IT2026-02', 'divya.ramesh@example.edu', '9845012345', 'Information Technology', 5, 9.10),
  ('Karthik Subramanian', 'AI2026-03', 'karthik.s@example.edu', '9789054321', 'Artificial Intelligence & Data Science', 4, 8.40)
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name);
