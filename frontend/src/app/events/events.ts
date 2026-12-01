
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EventService } from '../services/event';
import {
  Subject,
  Subscription,
  debounceTime,
  switchMap
} from 'rxjs';

@Component({
  selector: 'app-events',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './events.html',
  styleUrl: './events.css',
})
export class Events implements OnInit, OnDestroy {

  events: any[] = [];

  keyword = '';
  selectedDate = '';
  selectedCategory = '';
  sortBy = 'date';

  private searchSubject = new Subject<string>();
  private searchSubscription?: Subscription;

  constructor(private eventService: EventService) {}

  ngOnInit(): void {

    this.searchSubscription = this.searchSubject.pipe(
      debounceTime(300),
      switchMap(() =>
        this.eventService.filterEvents(
          this.selectedDate,
          this.selectedCategory,
          this.keyword.trim()
        )
      )
    ).subscribe({
      next: (data) => {
        this.events = data;
        this.sortEvents();
      },
      error: (error) => {
        console.error('Erreur:', error);
      }
    });

    this.searchSubject.next('');
  }

  // Recherche dynamique
  onSearch(event: Event): void {
    this.keyword = (event.target as HTMLInputElement).value;
    this.searchSubject.next(this.keyword);
  }

  // Filtrer par date
  onDateChange(event: Event): void {
    this.selectedDate = (event.target as HTMLInputElement).value;
    this.searchSubject.next(this.selectedDate);
  }

  // Filtrer par catégorie
  onCategoryChange(event: Event): void {
    this.selectedCategory = (event.target as HTMLSelectElement).value;
    this.searchSubject.next(this.selectedCategory);
  }

  // Choisir le type de tri
  onSortChange(event: Event): void {
    this.sortBy = (event.target as HTMLSelectElement).value;
    this.sortEvents();
  }

  // Trier les événements
  sortEvents(): void {
    this.events.sort((a, b) => {

      if (this.sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }

      if (this.sortBy === 'date-desc') {
        return b.date.localeCompare(a.date);
      }

      return a.date.localeCompare(b.date);
    });
  }

  ngOnDestroy(): void {
    this.searchSubscription?.unsubscribe();
  }
}
