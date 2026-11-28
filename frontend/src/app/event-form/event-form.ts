
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EventService } from '../services/event';

@Component({
  selector: 'app-event-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './event-form.html',
  styleUrl: './event-form.css',
})
export class EventForm {

  step = 1;

  event = {
    title: '',
    description: '',
    date: '',
    category: '',
    venue: '',
    capacity: 0
  };

  constructor(private eventService: EventService) {}

  createEvent(): void {

    this.eventService.addEvent(this.event).subscribe({

      next: (response) => {
        alert('Événement créé avec succès !');

        this.event = {
          title: '',
          description: '',
          date: '',
          category: '',
          venue: '',
          capacity: 0
        };

        this.step = 1;
      },

      error: (error) => {
        console.error('Erreur:', error);
        alert('Erreur lors de la création de l’événement');
      }

    });

  }

}