import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { SEED_STUDENTS } from '../data/seedData';
import StudentCard from '../components/StudentCard';
import withLogger from '../components/withLogger';
import { useAuth } from '../context/AuthContext';

function RawStudentList({ students }) {
  return (
    <div className="grid">
      {students.map(s => <StudentCard key={s.studentId} {...s} />)}
    </div>
  );
}
const LoggedStudentList = withLogger(RawStudentList, 'StudentList');

export default function StudentsPage() {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ studentName: '', department: 'CSE', email: '', marks: 80 });
  const [editingId, setEditingId] = useState(null);

  const canWrite = user?.role === 'ADMIN' || user?.role === 'FACULTY';
  const canDelete = user?.role === 'ADMIN';

  async function load() {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/api/students');
      setStudents(data);
    } catch {
      setStudents(SEED_STUDENTS);
      setError('Gateway offline — showing local demo dataset.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function save(e) {
    e.preventDefault();
    try {
      if (editingId) {
        const { data } = await api.put(`/api/students/${editingId}`, { ...form, marks: +form.marks });
        setStudents(prev => prev.map(s => (s.studentId === editingId ? data : s)));
      } else {
        const { data } = await api.post('/api/students', { ...form, marks: +form.marks });
        setStudents(prev => [...prev, data]);
      }
    } catch {
      if (editingId) {
        setStudents(prev => prev.map(s => (s.studentId === editingId ? { ...form, studentId: editingId, marks: +form.marks } : s)));
      } else {
        setStudents(prev => [...prev, { ...form, studentId: Date.now(), marks: +form.marks }]);
      }
    }
    setEditingId(null);
    setForm({ studentName: '', department: 'CSE', email: '', marks: 80 });
  }

  async function remove(id) {
    try { await api.delete(`/api/students/${id}`); } catch { /* demo fallback */ }
    setStudents(prev => prev.filter(s => s.studentId !== id));
  }

  const filtered = students.filter(s =>
    [s.studentName, s.department, s.email].some(v => (v || '').toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <div className="container">
      <h2>Student Dashboard</h2>
      <p className="muted" style={{ marginBottom: 14 }}>Signed in as {user?.fullName} ({user?.role})</p>
      {error && <div className="card" style={{ borderColor: '#fbbf24' }}>{error}</div>}
      {loading && <p className="muted">Loading students...</p>}

      {canWrite && (
        <form className="card" onSubmit={save}>
          <h3>{editingId ? 'Update Student' : 'Register Student'}</h3>
          <div className="grid" style={{ marginTop: 10 }}>
            <label>Name<input required value={form.studentName} onChange={e => setForm({ ...form, studentName: e.target.value })} /></label>
            <label>Department<input required value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} /></label>
            <label>Email<input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
            <label>Marks (0–100)<input type="number" min="0" max="100" required value={form.marks} onChange={e => setForm({ ...form, marks: e.target.value })} /></label>
          </div>
          <div className="row" style={{ marginTop: 8 }}>
            <button className="btn">{editingId ? 'Save Changes' : 'Add Student'}</button>
            {editingId && <button type="button" className="btn ghost" onClick={() => setEditingId(null)}>Cancel</button>}
          </div>
        </form>
      )}

      <div className="card">
        <label>Search Students<input placeholder="Search by name, department, or email" value={query} onChange={e => setQuery(e.target.value)} /></label>
        <table>
          <thead><tr><th>ID</th><th>Name</th><th>Dept</th><th>Email</th><th>Marks</th><th>Actions</th></tr></thead>
          <tbody>
            {filtered.map(s => (
              <tr key={s.studentId}>
                <td>{s.studentId}</td>
                <td><Link to={`/students/${s.studentId}`}>{s.studentName}</Link></td>
                <td><span className="badge">{s.department}</span></td>
                <td>{s.email}</td>
                <td>{s.marks}</td>
                <td className="row">
                  {canWrite && <button className="btn ghost" onClick={() => { setEditingId(s.studentId); setForm(s); }}>Edit</button>}
                  {canDelete && <button className="btn danger" onClick={() => remove(s.studentId)}>Delete</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 12 }}>Card Grid (withLogger HOC)</h3>
        <LoggedStudentList students={filtered} />
      </div>
    </div>
  );
}
