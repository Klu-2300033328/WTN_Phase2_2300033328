-- Verified Sample SQL Queries (GenAI & Backend Evaluation - Exercise 3)

-- 1. All students sorted by highest marks
SELECT student_id, student_name, department, marks FROM studentdb.students ORDER BY marks DESC;

-- 2. Department-wise student count and average marks
SELECT department, COUNT(*) AS total_students, ROUND(AVG(marks), 2) AS avg_marks
FROM studentdb.students
GROUP BY department
ORDER BY avg_marks DESC;

-- 3. Top scorers (marks >= 85)
SELECT student_name, department, marks FROM studentdb.students WHERE marks >= 85;

-- 4. Courses offered per department with total credits
SELECT department, COUNT(*) AS courses_count, SUM(credits) AS total_credits
FROM coursedb.courses
GROUP BY department;

-- 5. Grade distribution in marks table
SELECT grade, COUNT(*) AS student_entries
FROM marksdb.marks
GROUP BY grade
ORDER BY grade;

-- 6. Latest Kafka notifications
SELECT topic, message, received_at FROM marksdb.notifications ORDER BY received_at DESC LIMIT 10;
