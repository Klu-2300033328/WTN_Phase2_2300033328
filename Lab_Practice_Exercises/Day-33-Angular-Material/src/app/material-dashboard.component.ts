import { AfterViewInit, Component, ViewChild, inject } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { HttpClient } from '@angular/common/http';

export interface StudentRow { studentId: number; studentName: string; department: string; email: string; marks: number; }

@Component({
  selector: 'app-student-dialog',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Student Action</h2>
    <mat-dialog-content>Ready to add or edit student via Spring Boot REST API.</mat-dialog-content>
    <mat-dialog-actions align="end"><button mat-button mat-dialog-close>Close</button></mat-dialog-actions>
  `
})
export class StudentDialogComponent {}

@Component({
  selector: 'app-material-dashboard',
  standalone: true,
  imports: [
    MatToolbarModule, MatSidenavModule, MatTableModule, MatPaginatorModule,
    MatSortModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatDialogModule
  ],
  template: `
    <mat-toolbar color="primary">
      <span>Student Management Dashboard (Angular Material)</span>
      <span style="flex:1"></span>
      <button mat-raised-button color="accent" (click)="openDialog()">+ Add Student</button>
    </mat-toolbar>

    <mat-sidenav-container style="min-height: 80vh">
      <mat-sidenav mode="side" opened style="width:200px;padding:16px">
        <p>Dashboard</p><p>Students</p><p>Courses</p><p>Marks</p>
      </mat-sidenav>
      <mat-sidenav-content style="padding:20px">
        <mat-form-field appearance="outline">
          <mat-label>Search students</mat-label>
          <input matInput (keyup)="applyFilter($event)" placeholder="Name or department" />
        </mat-form-field>

        <table mat-table [dataSource]="dataSource" matSort>
          <ng-container matColumnDef="studentId"><th mat-header-cell *matHeaderCellDef mat-sort-header>ID</th><td mat-cell *matCellDef="let s">{{ s.studentId }}</td></ng-container>
          <ng-container matColumnDef="studentName"><th mat-header-cell *matHeaderCellDef mat-sort-header>Name</th><td mat-cell *matCellDef="let s">{{ s.studentName }}</td></ng-container>
          <ng-container matColumnDef="department"><th mat-header-cell *matHeaderCellDef mat-sort-header>Dept</th><td mat-cell *matCellDef="let s">{{ s.department }}</td></ng-container>
          <ng-container matColumnDef="email"><th mat-header-cell *matHeaderCellDef>Email</th><td mat-cell *matCellDef="let s">{{ s.email }}</td></ng-container>
          <ng-container matColumnDef="marks"><th mat-header-cell *matHeaderCellDef mat-sort-header>Marks</th><td mat-cell *matCellDef="let s">{{ s.marks }}</td></ng-container>
          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
        </table>
        <mat-paginator [pageSizeOptions]="[5, 10, 20]" showFirstLastButtons></mat-paginator>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `
})
export class MaterialDashboardComponent implements AfterViewInit {
  private http = inject(HttpClient);
  private dialog = inject(MatDialog);
  displayedColumns = ['studentId', 'studentName', 'department', 'email', 'marks'];
  dataSource = new MatTableDataSource<StudentRow>([
    { studentId: 1, studentName: 'Ananya Reddy', department: 'CSE', email: 'ananya@campus.edu', marks: 91.5 },
    { studentId: 2, studentName: 'Rohan Sharma', department: 'ECE', email: 'rohan@campus.edu', marks: 78.0 },
    { studentId: 3, studentName: 'Meera Iyer', department: 'CSE', email: 'meera@campus.edu', marks: 86.5 }
  ]);
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    this.http.get<StudentRow[]>('http://localhost:8080/api/students').subscribe({
      next: rows => (this.dataSource.data = rows),
      error: () => { /* keep seed rows when backend offline */ }
    });
  }
  applyFilter(e: Event): void {
    this.dataSource.filter = (e.target as HTMLInputElement).value.trim().toLowerCase();
  }
  openDialog(): void { this.dialog.open(StudentDialogComponent); }
}
