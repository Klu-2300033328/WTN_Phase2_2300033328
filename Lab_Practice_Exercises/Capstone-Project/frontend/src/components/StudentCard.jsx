import { Link } from 'react-router-dom';

export default function StudentCard({ studentId, studentName, department, marks, onSelect }) {
  const pass = marks >= 40;
  return (
    <div className="card" style={{ marginBottom: 0 }}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <strong>{studentName}</strong>
        <span className="badge">{department}</span>
      </div>
      <p className="muted" style={{ marginTop: 6 }}>ID: {studentId}</p>
      <p style={{ marginTop: 4 }}>Marks: <strong className={pass ? 'ok' : 'bad'}>{marks}</strong></p>
      <div className="row" style={{ marginTop: 10 }}>
        {studentId && <Link to={`/students/${studentId}`}>Details</Link>}
        {onSelect && <button className="btn ghost" onClick={() => onSelect({ studentId, studentName, department, marks })}>Select</button>}
      </div>
    </div>
  );
}
