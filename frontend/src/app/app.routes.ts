
import { Routes } from '@angular/router';
import { Events } from './events/events';
import { EventForm } from './event-form/event-form';

export const routes: Routes = [
  {
    path: 'events',
    component: Events
  },
  {
    path: 'event-form',
    component: EventForm
  },
  {
    path: '',
    redirectTo: 'events',
    pathMatch: 'full'
  }
];
