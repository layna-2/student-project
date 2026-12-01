import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProfileService } from '../../services/profile';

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

  constructor(private profileService: ProfileService) {}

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
}