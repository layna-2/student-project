
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EventService } from '../../services/event';
import { ReservationService } from '../../services/reservation';
import { TicketService } from '../../services/ticket';

@Component({
  selector: 'app-reservations',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reservations.html',
  styleUrl: './reservations.css'
})
export class Reservations implements OnInit {

  events: any[] = [];
  reservations: any[] = [];
  tickets: any[] = [];

  selectedEventId: number | null = null;
  message = '';

  constructor(
    private eventService: EventService,
    private reservationService: ReservationService,
    private ticketService: TicketService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadEvents();
    this.loadReservations();
    this.loadTickets();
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

  loadReservations(): void {
    this.reservationService.getReservations().subscribe({
      next: (data) => {
        this.reservations = data;
        this.cdr.detectChanges();
      },
      error: () => {
        this.message = 'Please login first.';
      }
    });
  }

  loadTickets(): void {
    this.ticketService.getMyTickets().subscribe({
      next: (data) => {
        this.tickets = data;
        this.cdr.detectChanges();
      },
      error: () => {
        this.message = 'Error loading tickets.';
      }
    });
  }

  createReservation(): void {
    if (!this.selectedEventId) {
      this.message = 'Please select an event.';
      return;
    }

    this.reservationService.createReservation(this.selectedEventId).subscribe({
      next: (data) => {
        this.message = data.message;
        this.loadReservations();
        this.loadTickets();
        this.selectedEventId = null;
      },
      error: (err) => {
        this.message = err.error?.message || 'Error creating reservation.';
      }
    });
  }

  cancelReservation(id: number): void {
    this.reservationService.cancelReservation(id).subscribe({
      next: (data) => {
        this.message = data.message;
        this.loadReservations();
        this.loadTickets();
      },
      error: (err) => {
        this.message = err.error?.message || 'Error cancelling reservation.';
      }
    });
  }
}

