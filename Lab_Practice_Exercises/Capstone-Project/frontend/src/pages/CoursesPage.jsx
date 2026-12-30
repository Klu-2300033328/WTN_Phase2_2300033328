import { useEffect, useState } from 'react';
import api from '../services/api';
import { SEED_COURSES } from '../data/seedData';
import withLogger from '../components/withLogger';

function RawCourseList({ courses }) {
  return (
    <table>
      <thead><tr><th>Code</th><th>Title</th><th>Department</th><th>Credits</th><th>Instructor</th></tr></thead>
      <tbody>
        {courses.map(c => (
          <tr key={c.id}><td>{c.code}</td><td>{c.title}</td><td><span className="badge">{c.department}</span></td><td>{c.credits}</td><td>{c.instructor}</td></tr>
        ))}
      </tbody>
    </table>
  );
}
const LoggedCourseList = withLogger(RawCourseList, 'CourseList');

export default function CoursesPage() {
  const [courses, setCourses] = useState(SEED_COURSES);
  useEffect(() => {
    api.get('/api/courses').then(r => setCourses(r.data)).catch(() => {});
  }, []);
  return (
    <div className="container">
      <h2>Course Management</h2>
      <div className="card"><LoggedCourseList courses={courses} /></div>
    </div>
  );
}
