import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Student, StudentHttpService } from './student-http.service';

@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [RouterLink],
  template: `
    <h2>Students (HttpClient + Loading/Error)</h2>
    @if (loading) { <p>Loading students...</p> }
    @if (error) { <p style="color:#f87171">{{ error }}</p> }
    <ul>
      @for (s of students; track s.studentId) {
        <li><a [routerLink]="['/students', s.studentId]">{{ s.studentName }}</a> — {{ s.department }} ({{ s.marks }})</li>
      }
    </ul>
    <a routerLink="/add-student">+ Add Student</a>
  `
})
export class StudentListComponent implements OnInit {
  private svc = inject(StudentHttpService);
  students: Student[] = [];
  loading = true;
  error = '';

  ngOnInit(): void {
    this.svc.getAll().subscribe({
      next: data => { this.students = data; this.loading = false; },
      error: () => { this.error = 'Could not load students from Spring Boot API.'; this.loading = false; }
    });
  }
}
