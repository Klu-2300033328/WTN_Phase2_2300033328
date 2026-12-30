import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Student, StudentHttpService } from './student-http.service';

@Component({
  selector: 'app-student-detail',
  standalone: true,
  template: `
    @if (student) {
      <h2>{{ student.studentName }}</h2>
      <p>Dept: {{ student.department }} | Email: {{ student.email }} | Marks: {{ student.marks }}</p>
    } @else { <p>Loading student...</p> }
  `
})
export class StudentDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private svc = inject(StudentHttpService);
  student?: Student;

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.svc.getById(id).subscribe(s => (this.student = s));
  }
}
