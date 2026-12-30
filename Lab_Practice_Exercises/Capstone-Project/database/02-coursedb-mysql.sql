CREATE DATABASE IF NOT EXISTS coursedb;
USE coursedb;

CREATE TABLE IF NOT EXISTS courses (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(20) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  department VARCHAR(80) NOT NULL,
  credits INT NOT NULL CHECK (credits BETWEEN 1 AND 8),
  instructor VARCHAR(100)
);

INSERT IGNORE INTO courses (code, title, department, credits, instructor) VALUES
('CS101', 'Spring Boot & Microservices', 'CSE', 4, 'Dr. Rao'),
('CS202', 'React & TypeScript Frontend', 'CSE', 3, 'Prof. Nair'),
('CS303', 'Cloud & Apache Kafka', 'CSE', 4, 'Dr. Sharma'),
('EC201', 'Digital Signal Processing', 'ECE', 4, 'Prof. Iyer'),
('IT105', 'Database Systems & SQL', 'IT', 3, 'Dr. Menon');
