import { Injectable } from '@angular/core';

export interface Student { studentId: number; studentName: string; department: string; email: string; marks: number; }

@Injectable({ providedIn: 'root' })
export class StudentService {
  private students: Student[] = [
    { studentId: 1, studentName: 'Ananya Reddy', department: 'CSE', email: 'ananya@campus.edu', marks: 91.5 },
    { studentId: 2, studentName: 'Rohan Sharma', department: 'ECE', email: 'rohan@campus.edu', marks: 78.0 }
  ];

  getStudents(): Student[] { return [...this.students]; }
  getStudentById(id: number): Student | undefined { return this.students.find(s => s.studentId === id); }
  addStudent(s: Omit<Student, 'studentId'>): Student {
    const next: Student = { ...s, studentId: Date.now() };
    this.students.push(next);
    return next;
  }
  updateStudent(id: number, patch: Partial<Student>): Student | undefined {
    const idx = this.students.findIndex(s => s.studentId === id);
    if (idx === -1) return undefined;
    this.students[idx] = { ...this.students[idx], ...patch };
    return this.students[idx];
  }
  deleteStudent(id: number): boolean {
    const len = this.students.length;
    this.students = this.students.filter(s => s.studentId !== id);
    return this.students.length < len;
  }
}
