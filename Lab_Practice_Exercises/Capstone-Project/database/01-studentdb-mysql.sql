CREATE DATABASE IF NOT EXISTS studentdb;
USE studentdb;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(120) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('ADMIN','FACULTY','STUDENT') NOT NULL DEFAULT 'STUDENT'
);

CREATE TABLE IF NOT EXISTS students (
  student_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_name VARCHAR(100) NOT NULL,
  department VARCHAR(80) NOT NULL,
  email VARCHAR(120) UNIQUE NOT NULL,
  marks DOUBLE NOT NULL CHECK (marks >= 0 AND marks <= 100)
);

INSERT IGNORE INTO students (student_name, department, email, marks) VALUES
('Ananya Reddy', 'CSE', 'ananya@campus.edu', 91.5),
('Rohan Sharma', 'ECE', 'rohan@campus.edu', 78.0),
('Meera Iyer', 'CSE', 'meera@campus.edu', 86.5),
('Karthik Naidu', 'IT', 'karthik@campus.edu', 82.0);
