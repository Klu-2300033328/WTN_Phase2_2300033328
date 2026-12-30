import { useRef, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { ClassLifecycleDemo, EffectLifecycleDemo } from '../components/LifecycleDemo';
import DataProvider from '../components/DataProvider';
import { SEED_STUDENTS } from '../data/seedData';

export function LabsOverview() {
  const [count, setCount] = useState(0);
  const [scores, setScores] = useState({ math: 85, java: 90, react: 78 });
  const total = +scores.math + +scores.java + +scores.react;
  const avg = (total / 3).toFixed(2);
  const status = avg >= 40 && scores.math >= 35 && scores.java >= 35 && scores.react >= 35 ? 'PASS' : 'FAIL';

  // useRef demo (Day 17)
  const focusRef = useRef(null);
  const [refOutput, setRefOutput] = useState('');

  // Controlled Registration Form (Day 18)
  const [reg, setReg] = useState({ name: '', rollNumber: '', email: '', department: 'CSE', gender: 'Female' });
  const [regErrors, setRegErrors] = useState({});
  const [submitted, setSubmitted] = useState(null);

  // Uncontrolled Registration Form ref (Day 18)
  const uncNameRef = useRef(null);
  const [uncSubmitted, setUncSubmitted] = useState('');

  function handleControlledSubmit(e) {
    e.preventDefault();
    const errs = {};
    if (!reg.name.trim()) errs.name = 'Student name is required';
    if (!/^[A-Z0-9]{6,12}$/i.test(reg.rollNumber)) errs.rollNumber = 'Roll number must be 6–12 alphanumeric characters';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reg.email)) errs.email = 'Valid email is required';
    setRegErrors(errs);
    if (Object.keys(errs).length === 0) setSubmitted(reg);
  }

  function handleUncontrolledSubmit(e) {
    e.preventDefault();
    setUncSubmitted(uncNameRef.current?.value || '(empty)');
  }

  return (
    <div className="grid">
      <div className="card">
        <h3>Counter (useState)</h3>
        <p style={{ fontSize: 32, margin: '10px 0' }}>{count}</p>
        <div className="row">
          <button className="btn" onClick={() => setCount(c => c + 1)}>+</button>
          <button className="btn ghost" onClick={() => setCount(c => c - 1)}>-</button>
          <button className="btn ghost" onClick={() => setCount(0)}>Reset</button>
        </div>
      </div>

      <div className="card">
        <h3>Marks Calculator</h3>
        <label>Math<input type="number" value={scores.math} onChange={e => setScores({ ...scores, math: e.target.value })} /></label>
        <label>Java<input type="number" value={scores.java} onChange={e => setScores({ ...scores, java: e.target.value })} /></label>
        <label>React<input type="number" value={scores.react} onChange={e => setScores({ ...scores, react: e.target.value })} /></label>
        <p>Total: <strong>{total}</strong> · Avg: <strong>{avg}</strong> · <strong className={status === 'PASS' ? 'ok' : 'bad'}>{status}</strong></p>
      </div>

      <div className="card">
        <h3>useRef &amp; DOM Access</h3>
        <label>Ref Input<input ref={focusRef} placeholder="Click focus or read" /></label>
        <div className="row">
          <button className="btn" type="button" onClick={() => focusRef.current?.focus()}>Focus Input</button>
          <button className="btn ghost" type="button" onClick={() => setRefOutput(focusRef.current?.value || '(empty)')}>Read Value</button>
        </div>
        {refOutput && <p className="muted" style={{ marginTop: 8 }}>Value: {refOutput}</p>}
      </div>

      <div className="card">
        <h3>Lifecycle (Class vs useEffect)</h3>
        <ClassLifecycleDemo />
        <EffectLifecycleDemo />
      </div>

      <form className="card" onSubmit={handleControlledSubmit} noValidate>
        <h3>Controlled Registration Form</h3>
        <label>Student Name<input value={reg.name} onChange={e => setReg({ ...reg, name: e.target.value })} /></label>
        {regErrors.name && <small className="bad">{regErrors.name}</small>}
        <label>Roll Number<input placeholder="23CS001" value={reg.rollNumber} onChange={e => setReg({ ...reg, rollNumber: e.target.value })} /></label>
        {regErrors.rollNumber && <small className="bad">{regErrors.rollNumber}</small>}
        <label>Email<input type="email" value={reg.email} onChange={e => setReg({ ...reg, email: e.target.value })} /></label>
        {regErrors.email && <small className="bad">{regErrors.email}</small>}
        <label>Department<select value={reg.department} onChange={e => setReg({ ...reg, department: e.target.value })}><option>CSE</option><option>ECE</option><option>IT</option><option>MECH</option></select></label>
        <label>Gender<select value={reg.gender} onChange={e => setReg({ ...reg, gender: e.target.value })}><option>Female</option><option>Male</option><option>Other</option></select></label>
        <button className="btn" style={{ marginTop: 8 }}>Submit</button>
        {submitted && <p className="ok" style={{ marginTop: 8 }}>Submitted: {submitted.name} ({submitted.rollNumber}, {submitted.department})</p>}
      </form>

      <div className="card">
        <h3>Uncontrolled Form (Ref)</h3>
        <form onSubmit={handleUncontrolledSubmit}>
          <label>Quick Student Name<input ref={uncNameRef} placeholder="Read on submit via ref" /></label>
          <button className="btn ghost">Submit Uncontrolled</button>
        </form>
        {uncSubmitted && <p className="muted" style={{ marginTop: 8 }}>Read from ref: {uncSubmitted}</p>}
        <hr style={{ margin: '14px 0', borderColor: '#334155' }} />
        <h3>Render Props (DataProvider)</h3>
        <DataProvider items={SEED_STUDENTS.slice(0, 3)} render={items => (
          <ul>{items.map(s => <li key={s.studentId} className="muted">{s.studentName} — {s.marks}</li>)}</ul>
        )} />
      </div>
    </div>
  );
}

export function LabsComparison() {
  return (
    <div className="card">
      <h3>Normal Components vs HOC vs Render Props</h3>
      <table>
        <thead><tr><th>Pattern</th><th>Reuse Mechanism</th><th>Best For</th></tr></thead>
        <tbody>
          <tr><td>Normal Component</td><td>Props &amp; children composition</td><td>Standard UI building blocks</td></tr>
          <tr><td>HOC (<code>withLogger</code>)</td><td>Wraps component in enhanced component</td><td>Cross-cutting concerns (logging, auth)</td></tr>
          <tr><td>Render Props (<code>DataProvider</code>)</td><td>Passes function returning JSX</td><td>Flexible shared state/data logic</td></tr>
        </tbody>
      </table>
    </div>
  );
}

export default function LabsLayout() {
  return (
    <div className="container">
      <h2>React Lab Exercises (Nested Routing)</h2>
      <div className="nav-links" style={{ margin: '12px 0 18px' }}>
        <NavLink end to="/labs">Overview &amp; Demos</NavLink>
        <NavLink to="/labs/patterns">HOC vs Render Props</NavLink>
      </div>
      <Outlet />
    </div>
  );
}
