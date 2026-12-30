import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Student, StudentHttpService } from './student-http.service';

@Component({
  selector: 'app-add-student',
  standalone: true,
  imports: [FormsModule],
  template: `
    <h2>Add Student</h2>
    <form (ngSubmit)="save()">
      <input [(ngModel)]="model.studentName" name="studentName" placeholder="Name" required />
      <input [(ngModel)]="model.department" name="department" placeholder="Department" required />
      <input [(ngModel)]="model.email" name="email" type="email" placeholder="Email" required />
      <input [(ngModel)]="model.marks" name="marks" type="number" min="0" max="100" required />
      <button type="submit">Save</button>
    </form>
  `
})
export class AddStudentComponent {
  private svc = inject(StudentHttpService);
  private router = inject(Router);
  model: Student = { studentName: '', department: 'CSE', email: '', marks: 80 };
  save(): void { this.svc.create(this.model).subscribe(() => this.router.navigate(['/students'])); }
}
