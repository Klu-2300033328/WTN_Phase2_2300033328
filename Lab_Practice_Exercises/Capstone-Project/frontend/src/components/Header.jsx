export default function Header({ title = 'Student Management Portal' }) {
  return (
    <header style={{ marginBottom: 16 }}>
      <h1>{title}</h1>
      <p className="muted">Wipro TalentNext Full-Stack React Capstone &amp; Lab Exercises</p>
    </header>
  );
}
