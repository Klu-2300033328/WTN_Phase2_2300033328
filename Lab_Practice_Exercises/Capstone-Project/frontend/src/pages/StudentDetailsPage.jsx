import { useParams, Link } from 'react-router-dom';
import { SEED_STUDENTS } from '../data/seedData';

export default function StudentDetailsPage() {
  const { id } = useParams();
  const student = SEED_STUDENTS.find(s => String(s.studentId) === String(id)) || {
    studentId: id, studentName: `Student #${id}`, department: 'CSE', email: 'student@campus.edu', marks: 85
  };
  return (
    <div className="container">
      <div className="card">
        <h2>StudentDetails (Dynamic Route: /students/{id})</h2>
        <p style={{ marginTop: 10 }}><strong>Name:</strong> {student.studentName}</p>
        <p><strong>Department:</strong> {student.department}</p>
        <p><strong>Email:</strong> {student.email}</p>
        <p><strong>Marks:</strong> {student.marks}</p>
        <br />
        <Link className="btn ghost" to="/students">Back to Students</Link>
      </div>
    </div>
  );
}
