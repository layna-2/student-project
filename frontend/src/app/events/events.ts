
import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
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
  imports: [CommonModule, FormsModule],
  templateUrl: './events.html',
  styleUrl: './events.css',
})
export class Events implements OnInit, OnDestroy {

  events: any[] = [];
  venues: any[] = [];

  keyword = '';
  selectedDate = '';
  selectedCategory = '';
  sortBy = 'date';

  editingEventId: number | null = null;

  editEventData = {
    title: '',
    description: '',
    date: '',
    category: '',
    venueId: null as number | null,
    capacity: 0
  };

  private searchSubject = new Subject<void>();
  private searchSubscription?: Subscription;

  constructor(
    private eventService: EventService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    // Charger les salles
    this.eventService.getVenues().subscribe({

      next: (data) => {
        this.venues = data;
      },

      error: (error) => {
        console.error('Erreur chargement des salles:', error);
      }

    });

    // Charger et rechercher les événements
    this.searchSubscription = this.searchSubject.pipe(
      debounceTime(300),

      switchMap(() => {

        const keyword = this.keyword.trim();

        if (
          keyword === '' &&
          this.selectedDate === '' &&
          this.selectedCategory === ''
        ) {
          return this.eventService.getEvents();
        }

        return this.eventService.filterEvents(
          this.selectedDate,
          this.selectedCategory,
          keyword
        );
      })

    ).subscribe({

      next: (data) => {
        this.events = [...data];
        this.sortEvents();
        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('Erreur chargement événements:', error);
        this.events = [];
        this.cdr.detectChanges();
      }

    });

    this.searchSubject.next();
  }

  // Recherche par mot-clé
  onSearch(event: Event): void {
    this.keyword = (event.target as HTMLInputElement).value;
    this.searchSubject.next();
  }

  // Filtrer par date
  onDateChange(event: Event): void {
    this.selectedDate = (event.target as HTMLInputElement).value;
    this.searchSubject.next();
  }

  // Filtrer par catégorie
  onCategoryChange(event: Event): void {
    this.selectedCategory = (event.target as HTMLSelectElement).value;
    this.searchSubject.next();
  }

  // Trier les événements
  onSortChange(event: Event): void {
    this.sortBy = (event.target as HTMLSelectElement).value;
    this.sortEvents();
  }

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

  // Récupérer la salle sélectionnée
  get selectedEditVenue(): any {
    return this.venues.find(
      venue => venue.id === Number(this.editEventData.venueId)
    );
  }

  // Préparer la modification
  startEdit(event: any): void {

    this.editingEventId = event.id;

    this.editEventData = {
      title: event.title,
      description: event.description || '',
      date: event.date,
      category: event.category,
      venueId: event.venueId || null,
      capacity: event.capacity
    };
  }

  // Annuler la modification
  cancelEdit(): void {
    this.editingEventId = null;
  }

  // Enregistrer les modifications
  saveEdit(): void {

    if (this.editingEventId === null) {
      return;
    }

    const venue = this.selectedEditVenue;

    if (
      !this.editEventData.title.trim() ||
      !this.editEventData.date ||
      !this.editEventData.category ||
      !venue ||
      !Number.isInteger(Number(this.editEventData.capacity)) ||
      this.editEventData.capacity <= 0
    ) {
      alert('Veuillez remplir correctement tous les champs et choisir une salle.');
      return;
    }

    if (this.editEventData.capacity > venue.capacity) {
      alert(
        `La capacité de l'événement dépasse celle de la salle (${venue.capacity} places).`
      );
      return;
    }

    this.eventService.updateEvent(
      this.editingEventId,
      this.editEventData
    ).subscribe({

      next: () => {

        alert('Événement modifié avec succès !');

        this.editingEventId = null;
        this.searchSubject.next();

      },

      error: (error) => {

        console.error('Erreur modification:', error);

        alert(
          error.error?.message ||
          'Erreur lors de la modification de l’événement.'
        );

      }

    });
  }

  // Supprimer un événement
  deleteEvent(id: number): void {

    const confirmation = window.confirm(
      'Voulez-vous vraiment supprimer cet événement ?'
    );

    if (!confirmation) {
      return;
    }

    this.eventService.deleteEvent(id).subscribe({

      next: () => {
        alert('Événement supprimé avec succès !');
        this.searchSubject.next();
      },

      error: (error) => {
        console.error('Erreur suppression:', error);

        alert(
          error.error?.message ||
          'Erreur lors de la suppression de l’événement.'
        );
      }

    });
  }

  ngOnDestroy(): void {
    this.searchSubscription?.unsubscribe();
  }

}
