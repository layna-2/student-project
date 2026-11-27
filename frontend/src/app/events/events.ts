
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EventService } from '../services/event';
import {
  Subject,
  Subscription,
  debounceTime,
  distinctUntilChanged,
  switchMap
} from 'rxjs';

@Component({
  selector: 'app-events',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './events.html',
  styleUrl: './events.css',
})
export class Events implements OnInit, OnDestroy {

  events: any[] = [];

  private searchSubject = new Subject<string>();
  private searchSubscription?: Subscription;

  constructor(private eventService: EventService) {}

  ngOnInit(): void {

    this.searchSubscription = this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(keyword => {
        if (keyword.trim()) {
          return this.eventService.searchEvents(keyword.trim());
        }

        return this.eventService.getEvents();
      })
    ).subscribe({
      next: (data) => {
        this.events = data;
      },
      error: (error) => {
        console.error('Erreur:', error);
      }
    });

    this.searchSubject.next('');
  }

  // Recherche dynamique
  onSearch(event: Event): void {
    const keyword = (event.target as HTMLInputElement).value;
    this.searchSubject.next(keyword);
  }

  ngOnDestroy(): void {
    this.searchSubscription?.unsubscribe();
  }
}
