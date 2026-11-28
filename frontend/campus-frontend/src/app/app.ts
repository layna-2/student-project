import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Reservation } from './features/reservation/reservation';

@Component({
  imports: [RouterOutlet , Reservation],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('campus-frontend');
}
