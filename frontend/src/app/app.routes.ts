import { Routes } from '@angular/router';
import { Clubs } from './pages/clubs/clubs';
import { Dashboard } from './pages/dashboard/dashboard';
import { Profile } from './pages/profile/profile';
import { Login } from './pages/login/login';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'clubs', component: Clubs },
  { path: 'dashboard', component: Dashboard },
  { path: 'profile', component: Profile },
  { path: '', redirectTo: 'login', pathMatch: 'full' }
];