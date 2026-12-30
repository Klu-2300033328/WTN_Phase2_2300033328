export default function Welcome({ name = 'Ananya Reddy', department = 'CSE', rollNo = '23CS001' }) {
  return (
    <div className="card">
      <h3>Welcome, {name}!</h3>
      <p className="muted">Department: {department} · Roll No: {rollNo}</p>
    </div>
  );
}
