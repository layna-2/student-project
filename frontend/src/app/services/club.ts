import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ClubService {

  private apiUrl = 'http://localhost:3000/api/clubs';

  constructor(private http: HttpClient) {}

  getAllClubs(): Observable<any> {
    return this.http.get(this.apiUrl);
  }

  getClubById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}`);
  }

  getMyClubs(): Observable<any> {
    return this.http.get(`${this.apiUrl}/my-clubs`);
  }

  joinClub(id: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/${id}/join`, {});
  }

  leaveClub(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}/leave`);
  }
}