import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('admin@campus.edu');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await login(email, password);
    setLoading(false);
    if (res.ok) navigate('/students');
    else setError(res.message);
  }

  return (
    <div className="auth-split">
      <section className="auth-left">
        <div className="auth-left-inner">
          <div className="auth-crest" aria-hidden="true">
            <svg viewBox="0 0 64 48" width="54" height="40" fill="none">
              <path d="M32 4 2 18l30 14 30-14L32 4Z" fill="#ffffff" />
              <path d="M14 25v11c0 4 8 8 18 8s18-4 18-8V25l-18 8.4L14 25Z" fill="#dbeafe" />
              <path d="M56 21v14" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
              <circle cx="56" cy="36" r="3" fill="#93c5fd" />
            </svg>
          </div>
          <h1>Student Management System</h1>
          <p>A centralized platform to manage students, courses, attendance, grades and more.</p>
          <div className="auth-feats">
            <div className="auth-feat">Manage Students</div>
            <div className="auth-feat">Academic Records</div>
            <div className="auth-feat">Generate Reports</div>
          </div>
        </div>
        <svg className="auth-wave" viewBox="0 0 160 800" preserveAspectRatio="none" aria-hidden="true">
          <path d="M58 0 C138 180, -18 420, 88 800 L160 800 L160 0 Z" fill="#2563eb" opacity="0.92" />
          <path d="M98 0 C176 210, 28 450, 118 800 L160 800 L160 0 Z" fill="#f1f5fb" />
        </svg>
      </section>

      <section className="auth-right">
        <div className="auth-box">
          <h2>Sign in</h2>
          <p className="muted" style={{ marginBottom: 18 }}>JWT Authentication &amp; Role-Based Access (ADMIN / FACULTY / STUDENT)</p>
          {error && <p className="bad" style={{ marginBottom: 10 }}>{error}</p>}
          <form onSubmit={onSubmit}>
            <label>Email<input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
            <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
            <button className="btn" style={{ width: '100%', marginTop: 10, padding: '12px 16px' }} disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
          <div className="row" style={{ marginTop: 16, justifyContent: 'center' }}>
            <button className="btn ghost" type="button" onClick={() => { setEmail('admin@campus.edu'); setPassword('admin123'); }}>Admin</button>
            <button className="btn ghost" type="button" onClick={() => { setEmail('faculty@campus.edu'); setPassword('faculty123'); }}>Faculty</button>
            <button className="btn ghost" type="button" onClick={() => { setEmail('student@campus.edu'); setPassword('student123'); }}>Student</button>
          </div>
        </div>
      </section>
    </div>
  );
}
