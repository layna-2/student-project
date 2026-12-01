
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

  today = new Date().toISOString().split('T')[0];

  step = 1;
  loading = false;
  errorMessage = '';

  event = {
    title: '',
    description: '',
    date: '',
    category: '',
    venue: '',
    capacity: 0
  };

  constructor(private eventService: EventService) {}

  // Modifier la description
  onDescriptionInput(event: Event): void {
    this.event.description =
      (event.target as HTMLElement).innerHTML;
  }

  // Formater le texte
  formatText(command: string): void {
    document.execCommand(command, false);
  }

  // Passer à l'étape suivante
  nextStep(): void {
    if (this.step < 3) {
      this.step++;
    }
  }

  // Revenir à l'étape précédente
  previousStep(): void {
    if (this.step > 1) {
      this.step--;
    }
  }

  // Vérifier les informations
  isValidStep1(): boolean {
    return this.event.title.trim().length > 0;
  }

  isValidStep2(): boolean {
    return !!this.event.date &&
           !!this.event.category;
  }

  isValidStep3(): boolean {
    return this.event.venue.trim().length > 0 &&
           Number.isInteger(Number(this.event.capacity)) &&
           this.event.capacity > 0;
  }

  // Créer un événement
  createEvent(): void {

    if (!this.isValidStep1() ||
        !this.isValidStep2() ||
        !this.isValidStep3()) {
      this.errorMessage = 'Veuillez remplir correctement tous les champs.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.eventService.addEvent(this.event).subscribe({

      next: () => {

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
        this.loading = false;
      },

      error: (error) => {

        console.error('Erreur:', error);

        this.errorMessage =
          error.error?.message ||
          'Erreur lors de la création de l’événement';

        this.loading = false;
      }

    });
  }
}
