import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="profile-card">
      <!-- Interpolation -->
      <h2>{{ studentName }} — Student Profile</h2>
      <!-- Property Binding -->
      <img [src]="avatarUrl" [alt]="studentName" width="80" />
      <p>Department: <strong>{{ department }}</strong> | Marks: <strong>{{ marks }}</strong></p>

      <!-- Two-way Binding (ngModel) -->
      <label>Update Name: <input [(ngModel)]="studentName" /></label>
      <label>Update Marks: <input type="number" [(ngModel)]="marks" /></label>

      <!-- Event Binding -->
      <button (click)="boostMarks()">Add Bonus (+2)</button>
      <button [disabled]="marks >= 100" (click)="resetMarks()">Reset</button>
    </div>
  `
})
export class StudentComponent {
  studentName = 'Ananya Reddy';
  department = 'CSE';
  marks = 91.5;
  avatarUrl = 'https://api.dicebear.com/9.x/initials/svg?seed=AR';

  boostMarks(): void { this.marks = Math.min(100, this.marks + 2); }
  resetMarks(): void { this.marks = 80; }
}
