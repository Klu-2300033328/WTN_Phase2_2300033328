import { Component, EventEmitter, Input, Output } from '@angular/core';

export interface StudentCardData { id: number; name: string; department: string; marks: number; }

@Component({
  selector: 'app-student-card',
  standalone: true,
  template: `
    <div class="card">
      <h4>{{ student.name }} ({{ student.department }})</h4>
      <p>Marks: {{ student.marks }}</p>
      <button (click)="selected.emit(student)">Select Student</button>
    </div>
  `
})
export class ChildStudentCardComponent {
  @Input({ required: true }) student!: StudentCardData;
  @Output() selected = new EventEmitter<StudentCardData>();
}

@Component({
  selector: 'app-parent',
  standalone: true,
  imports: [ChildStudentCardComponent],
  template: `
    <h2>Parent Component</h2>
    @if (activeStudent) {
      <p>Selected from child: <strong>{{ activeStudent.name }}</strong></p>
    }
    @for (s of students; track s.id) {
      <app-student-card [student]="s" (selected)="onSelect($event)" />
    }
  `
})
export class ParentComponent {
  activeStudent?: StudentCardData;
  students: StudentCardData[] = [
    { id: 1, name: 'Ananya Reddy', department: 'CSE', marks: 91.5 },
    { id: 2, name: 'Rohan Sharma', department: 'ECE', marks: 78.0 },
    { id: 3, name: 'Meera Iyer', department: 'CSE', marks: 86.5 }
  ];
  onSelect(student: StudentCardData): void { this.activeStudent = student; }
}
