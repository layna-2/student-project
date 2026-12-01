import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClubService } from '../../services/club';

@Component({
  selector: 'app-clubs',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './clubs.html',
  styleUrl: './clubs.css'
})
export class Clubs implements OnInit {

  clubs: any[] = [];
  myClubs: any[] = [];
  message = '';

  constructor(
    private clubService: ClubService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadClubs();
    this.loadMyClubs();
  }

  loadClubs(): void {
    this.clubService.getAllClubs().subscribe({
      next: (data) => {
        this.clubs = data;
        this.cdr.detectChanges();
      },
      error: () => {
        this.message = 'Error loading clubs';
      }
    });
  }

  loadMyClubs(): void {
    this.clubService.getMyClubs().subscribe({
      next: (data) => {
        this.myClubs = data;
        this.cdr.detectChanges();
      },
      error: () => {
        this.myClubs = [];
      }
    });
  }

  isMember(id: number): boolean {
    return this.myClubs.some(club => club.id === id);
  }

  joinClub(id: number): void {
    this.clubService.joinClub(id).subscribe({
      next: () => {
        this.message = 'You joined the club successfully!';
        this.loadMyClubs();
      },
      error: (err) => {
        this.message = err.error?.message || 'Error joining club';
        this.loadMyClubs();
      }
    });
  }

  leaveClub(id: number): void {
    this.clubService.leaveClub(id).subscribe({
      next: () => {
        this.message = 'You left the club successfully!';
        this.loadMyClubs();
      },
      error: (err) => {
        this.message = err.error?.message || 'Error leaving club';
      }
    });
  }
}