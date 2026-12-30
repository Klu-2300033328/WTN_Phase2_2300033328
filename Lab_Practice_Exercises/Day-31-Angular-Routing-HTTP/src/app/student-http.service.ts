import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Student { studentId?: number; studentName: string; department: string; email: string; marks: number; }

@Injectable({ providedIn: 'root' })
export class StudentHttpService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/students';

  getAll(): Observable<Student[]> { return this.http.get<Student[]>(this.apiUrl); }
  getById(id: number): Observable<Student> { return this.http.get<Student>(`${this.apiUrl}/${id}`); }
  create(s: Student): Observable<Student> { return this.http.post<Student>(this.apiUrl, s); }
  update(id: number, s: Student): Observable<Student> { return this.http.put<Student>(`${this.apiUrl}/${id}`, s); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.apiUrl}/${id}`); }
}
