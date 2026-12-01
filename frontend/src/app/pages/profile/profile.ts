
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProfileService } from '../../services/profile';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile implements OnInit {

  profile: any = {
    firstname: '',
    lastname: '',
    email: '',
    bio: ''
  };

  message = '';

  constructor(
    private profileService: ProfileService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.profileService.getProfile().subscribe({
      next: (data) => {
        this.profile = data;
      },
      error: () => {
        this.message = 'Please login first.';
      }
    });
  }

  updateProfile(): void {
    this.profileService.updateProfile(this.profile).subscribe({
      next: () => {
        this.message = 'Profile updated successfully!';
      },
      error: () => {
        this.message = 'Error updating profile.';
      }
    });
  }

  deleteProfile(): void {
    const confirmed = confirm(
      'Are you sure you want to delete your account permanently?'
    );

    if (!confirmed) {
      return;
    }

    this.profileService.deleteProfile().subscribe({
      next: () => {
        this.authService.logout();
        this.message = 'Profile deleted successfully!';
        this.router.navigate(['/login']);
      },
      error: () => {
        this.message = 'Error deleting profile.';
      }
    });
  }
}
