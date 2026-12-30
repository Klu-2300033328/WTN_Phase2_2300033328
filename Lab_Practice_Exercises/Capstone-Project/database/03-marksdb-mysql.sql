CREATE DATABASE IF NOT EXISTS marksdb;
USE marksdb;

CREATE TABLE IF NOT EXISTS marks (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id BIGINT NOT NULL,
  student_name VARCHAR(100) NOT NULL,
  course_code VARCHAR(20) NOT NULL,
  score DOUBLE NOT NULL CHECK (score BETWEEN 0 AND 100),
  grade VARCHAR(4) NOT NULL,
  semester VARCHAR(20)
);

CREATE TABLE IF NOT EXISTS notifications (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  topic VARCHAR(80) NOT NULL,
  message VARCHAR(255) NOT NULL,
  received_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO marks (student_id, student_name, course_code, score, grade, semester) VALUES
(1, 'Ananya Reddy', 'CS101', 92.5, 'A+', 'Sem 6'),
(1, 'Ananya Reddy', 'CS202', 89.0, 'A', 'Sem 6'),
(2, 'Rohan Sharma', 'EC201', 78.0, 'B', 'Sem 4'),
(3, 'Meera Iyer', 'CS303', 86.5, 'A', 'Sem 8'),
(4, 'Karthik Naidu', 'IT105', 82.0, 'A', 'Sem 2');
