import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface StudentItem { id: number; name: string; department: string; marks: number; fees: number; enrolledOn: Date; }

@Component({
  selector: 'app-directives-pipes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h2>Student List (Directives &amp; Built-in Pipes)</h2>
    <select [(ngModel)]="selectedDept">
      <option value="">All Departments</option>
      <option value="CSE">CSE</option>
      <option value="ECE">ECE</option>
      <option value="IT">IT</option>
    </select>

    <!-- Modern Control Flow: @if, @for, @switch -->
    @if (filteredStudents.length === 0) {
      <p>No students found.</p>
    } @else {
      <ul>
        @for (s of filteredStudents; track s.id) {
          <li [ngClass]="{ 'topper': s.marks >= 85, 'needs-help': s.marks < 40 }"
              [ngStyle]="{ 'font-weight': s.marks >= 90 ? '700' : '400' }">
            {{ s.name | uppercase }} ({{ s.department | lowercase }}) —
            Marks: {{ s.marks | number:'1.1-2' }} |
            Fees: {{ s.fees | currency:'INR' }} |
            Joined: {{ s.enrolledOn | date:'mediumDate' }}
            @switch (s.department) {
              @case ('CSE') { <span>[Computing Block]</span> }
              @case ('ECE') { <span>[Electronics Block]</span> }
              @default { <span>[Main Block]</span> }
            }
          </li>
        }
      </ul>
    }

    <!-- Traditional Structural Directives reference: *ngIf, *ngFor, *ngSwitch -->
    <div *ngIf="showLegacy" [ngSwitch]="selectedDept">
      <p *ngSwitchCase="'CSE'">Legacy *ngSwitchCase: Computer Science selected</p>
      <p *ngFor="let s of filteredStudents">{{ s.name }}</p>
    </div>
  `
})
export class DirectivesPipesComponent {
  selectedDept = '';
  showLegacy = false;
  students: StudentItem[] = [
    { id: 1, name: 'Ananya Reddy', department: 'CSE', marks: 91.5, fees: 95000, enrolledOn: new Date(2024, 7, 1) },
    { id: 2, name: 'Rohan Sharma', department: 'ECE', marks: 78.0, fees: 92000, enrolledOn: new Date(2024, 7, 3) },
    { id: 3, name: 'Karthik Naidu', department: 'IT', marks: 82.25, fees: 90000, enrolledOn: new Date(2024, 7, 5) }
  ];

  get filteredStudents(): StudentItem[] {
    return this.selectedDept ? this.students.filter(s => s.department === this.selectedDept) : this.students;
  }
}
