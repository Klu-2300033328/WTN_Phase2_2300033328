import { Routes } from '@angular/router';

export const appRoutes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', loadComponent: () => import('./student-http.service').then(m => m.StudentHttpService as any) },
  { path: 'students', loadComponent: () => import('./student-list.component').then(m => m.StudentListComponent) },
  { path: 'students/:id', loadComponent: () => import('./student-detail.component').then(m => m.StudentDetailComponent) },
  { path: 'add-student', loadComponent: () => import('./add-student.component').then(m => m.AddStudentComponent) }
];
