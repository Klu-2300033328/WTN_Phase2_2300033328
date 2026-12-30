import { useEffect, useState } from 'react';
import api from '../services/api';
import { SEED_MARKS } from '../data/seedData';

export default function MarksPage() {
  const [marks, setMarks] = useState(SEED_MARKS);
  const [notifications, setNotifications] = useState([
    { id: 1, topic: 'student-events', message: 'StudentRegistered: Ananya Reddy (CSE)' }
  ]);
  useEffect(() => {
    api.get('/api/marks').then(r => setMarks(r.data)).catch(() => {});
    api.get('/api/marks/notifications').then(r => setNotifications(r.data)).catch(() => {});
  }, []);
  return (
    <div className="container">
      <h2>Marks Management &amp; Kafka Notifications</h2>
      <div className="card">
        <table>
          <thead><tr><th>Student</th><th>Course</th><th>Score</th><th>Grade</th><th>Semester</th></tr></thead>
          <tbody>
            {marks.map(m => (
              <tr key={m.id}><td>{m.studentName}</td><td>{m.courseCode}</td><td>{m.score}</td><td><span className="badge">{m.grade}</span></td><td>{m.semester}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card">
        <h3>Kafka Consumer Log (<code>student-events</code>)</h3>
        <ul style={{ marginTop: 10 }}>
          {notifications.map(n => <li key={n.id} className="muted">{n.topic}: {n.message}</li>)}
        </ul>
      </div>
    </div>
  );
}
