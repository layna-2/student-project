
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Ticket } from '../models/ticket';

@Injectable({
  providedIn: 'root'
})
export class TicketService {

  private apiUrl = 'http://localhost:3000/api/tickets';

  constructor(private http: HttpClient) {}

  // Get all tickets
  getAllTickets(): Observable<any> {
    return this.http.get(this.apiUrl);
  }

  // Get one ticket
  getTicketById(id: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}`);
  }
}
