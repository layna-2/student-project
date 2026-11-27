
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EventService {

  private apiUrl = 'http://localhost:3001/events';

  constructor(private http: HttpClient) {}

  // Afficher tous les événements
  getEvents(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  // Ajouter un événement
  addEvent(event: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, event);
  }

  // Modifier un événement
  updateEvent(id: number, event: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, event);
  }

  // Supprimer un événement
  deleteEvent(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }

  // Rechercher un événement
  searchEvents(keyword: string): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.apiUrl}/search?keyword=${encodeURIComponent(keyword)}`
    );
  }

  // Filtrer par date et catégorie
  filterEvents(date?: string, category?: string): Observable<any[]> {
    const params: any = {};

    if (date) params.date = date;
    if (category) params.category = category;

    return this.http.get<any[]>(`${this.apiUrl}/filter`, { params });
  }
}

