import { Component, inject } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-student-forms',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule],
  template: `
    <h2>1. Template-Driven Student Registration Form</h2>
    <form #tdForm="ngForm" (ngSubmit)="submitTemplate(tdForm.value)">
      <input name="studentName" [(ngModel)]="td.studentName" required minlength="3" placeholder="Name" />
      <input name="email" [(ngModel)]="td.email" required email placeholder="Email" />
      <input name="marks" [(ngModel)]="td.marks" type="number" min="0" max="100" required />
      <button [disabled]="tdForm.invalid">Submit Template Form</button>
    </form>

    <h2>2. Reactive Student Registration Form</h2>
    <form [formGroup]="form" (ngSubmit)="submitReactive()">
      <input formControlName="studentName" placeholder="Student Name" />
      @if (form.controls.studentName.touched && form.controls.studentName.invalid) {
        <small>Name is required (min 3 characters).</small>
      }
      <input formControlName="rollNumber" placeholder="Roll No (e.g. 23CS001)" />
      @if (form.controls.rollNumber.touched && form.controls.rollNumber.invalid) {
        <small>Roll number must match 2 digits + 2 letters + 3 digits.</small>
      }
      <input formControlName="email" placeholder="Email" />
      @if (form.controls.email.touched && form.controls.email.invalid) {
        <small>Enter a valid email address.</small>
      }
      <input formControlName="marks" type="number" placeholder="Marks (0-100)" />
      @if (form.controls.marks.touched && form.controls.marks.invalid) {
        <small>Marks must be between 0 and 100.</small>
      }
      <button type="submit" [disabled]="form.invalid">Submit Reactive Form</button>
    </form>
  `
})
export class StudentFormsComponent {
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);
  td = { studentName: '', email: '', marks: 80 };

  form = this.fb.nonNullable.group({
    studentName: ['', [Validators.required, Validators.minLength(3)]],
    rollNumber: ['', [Validators.required, Validators.pattern(/^\d{2}[A-Z]{2}\d{3}$/i)]],
    email: ['', [Validators.required, Validators.email]],
    department: ['CSE', Validators.required],
    marks: [80, [Validators.required, Validators.min(0), Validators.max(100)]]
  });

  submitTemplate(val: unknown): void { console.log('Template form:', val); }
  submitReactive(): void {
    if (this.form.invalid) return;
    this.http.post('http://localhost:8080/api/students', this.form.getRawValue()).subscribe({
      next: res => console.log('Saved via API:', res),
      error: err => console.error('API error:', err)
    });
  }
}
