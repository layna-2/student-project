import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EventService {

  private apiUrl = 'http://localhost:3000/api/events';

  constructor(private http: HttpClient) {}

  getAllEvents(): Observable<any> {
    return this.http.get(this.apiUrl);
  }

  getMyEvents(): Observable<any> {
    return this.http.get(`${this.apiUrl}/my-events`);
  }

  attendEvent(id: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/${id}/attend`, {});
  }

  leaveEvent(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}/leave`);
  }
}