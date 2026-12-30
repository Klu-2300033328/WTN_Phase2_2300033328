const http = require('http');

const students = [
  { studentId: 1, studentName: 'Ananya Reddy', department: 'CSE', marks: 91.5 },
  { studentId: 2, studentName: 'Rohan Sharma', department: 'ECE', marks: 78.0 },
  { studentId: 3, studentName: 'Meera Iyer', department: 'CSE', marks: 86.5 }
];

const server = http.createServer((req, res) => {
  if (req.url === '/students' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(students, null, 2));
    return;
  }
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ message: 'Not Found' }));
});

const PORT = 3002;
server.listen(PORT, () => console.log(`JSON Student server running at http://localhost:${PORT}/students`));
