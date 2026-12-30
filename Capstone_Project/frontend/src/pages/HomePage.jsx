import Header from '../components/Header';
import Welcome from '../components/Welcome';
import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <div className="container">
      <Header />
      <Welcome />
      <div className="grid">
        <div className="card"><h3>Student Dashboard</h3><p className="muted">Full CRUD, search, and backend REST API integration.</p><br /><Link to="/students" className="btn">Open Students</Link></div>
        <div className="card"><h3>Courses &amp; Marks</h3><p className="muted">Microservices-backed courses, marks &amp; Kafka notifications.</p><br /><Link to="/courses" className="btn">Open Courses</Link></div>
        <div className="card"><h3>React Labs (Days 14–21)</h3><p className="muted">Counter, Marks Calculator, Forms, Refs, HOC, Render Props, Lifecycle.</p><br /><Link to="/labs" className="btn">Open Labs</Link></div>
      </div>
    </div>
  );
}
