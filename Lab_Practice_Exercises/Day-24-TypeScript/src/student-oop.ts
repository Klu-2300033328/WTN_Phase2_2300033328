// Exercises 3, 4, 5, 6: Student class, inheritance, interfaces, array of Student objects

export interface Person {
  name: string;
  email: string;
}

export interface Gradable {
  getGrade(): string;
}

export class Student implements Person, Gradable {
  constructor(
    public studentId: number,
    public name: string,
    public department: string,
    public email: string,
    public marks: number
  ) {}

  getGrade(): string {
    if (this.marks >= 90) return 'A+';
    if (this.marks >= 80) return 'A';
    if (this.marks >= 70) return 'B';
    if (this.marks >= 60) return 'C';
    if (this.marks >= 40) return 'D';
    return 'F';
  }

  display(): string {
    return `[#${this.studentId}] ${this.name} (${this.department}) - ${this.marks} marks, Grade: ${this.getGrade()}`;
  }
}

export class ScholarshipStudent extends Student {
  constructor(
    studentId: number,
    name: string,
    department: string,
    email: string,
    marks: number,
    public scholarshipAmount: number
  ) {
    super(studentId, name, department, email, marks);
  }

  override display(): string {
    return `${super.display()} | Scholarship: Rs.${this.scholarshipAmount}`;
  }
}

const students: Student[] = [
  new ScholarshipStudent(1, 'Ananya Reddy', 'CSE', 'ananya@campus.edu', 92.5, 50000),
  new Student(2, 'Rohan Sharma', 'ECE', 'rohan@campus.edu', 78.0),
  new Student(3, 'Meera Iyer', 'CSE', 'meera@campus.edu', 86.5),
  new Student(4, 'Karthik Naidu', 'IT', 'karthik@campus.edu', 82.0)
];

console.log('--- Student Objects ---');
students.forEach(s => console.log(s.display()));
