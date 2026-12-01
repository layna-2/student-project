
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EventService } from '../../services/event';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  events: any[] = [];
  myEvents: any[] = [];
  message = '';

  constructor(
    private eventService: EventService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadEvents();
    this.loadMyEvents();
  }

  loadEvents(): void {
    this.eventService.getAllEvents().subscribe({
      next: (data) => {
        this.events = data;
        this.cdr.detectChanges();
      },
      error: () => {
        this.message = 'Error loading events.';
      }
    });
  }

  loadMyEvents(): void {
    this.eventService.getMyEvents().subscribe({
      next: (data) => {
        this.myEvents = data;
        this.cdr.detectChanges();
      },
      error: () => {
        this.message = 'Please login first.';
      }
    });
  }

  isRegistered(id: number): boolean {
    return this.myEvents.some(event => event.id === id);
  }

  attendEvent(id: number): void {
    this.eventService.attendEvent(id).subscribe({
      next: () => {
        this.message = 'You joined the event successfully!';
        this.loadMyEvents();
      },
      error: (err) => {
        this.message = err.error?.message || 'Error joining event.';
      }
    });
  }

  leaveEvent(id: number): void {
    this.eventService.leaveEvent(id).subscribe({
      next: () => {
        this.message = 'You left the event successfully!';
        this.loadMyEvents();
      },
      error: () => {
        this.message = 'Error leaving event.';
      }
    });
  }
}
