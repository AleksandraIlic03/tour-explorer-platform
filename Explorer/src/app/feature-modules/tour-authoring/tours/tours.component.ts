import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TourAuthoringService } from '../tour-authoring.service';
import { Tour } from '../model/tour.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

@Component({
  selector: 'xp-tours',
  templateUrl: './tours.component.html',
  styleUrls: ['./tours.component.css']
})
export class ToursComponent implements OnInit {

  tours: Tour[] = [];
  authorId: number;
  
  constructor(
    private service: TourAuthoringService, 
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.authorId = this.authService.user$.value.id;
    this.getTours();
  }
  
  deleteTour(id: number): void {
    this.service.deleteTour(id).subscribe({
      next: () => {
        this.getTours();
      },
    })
  }

  getTours(): void {
    this.service.getToursByAuthor(this.authorId).subscribe({
      next: (result: PagedResults<Tour>) => {
        this.tours = result.results;
      },
      error: () => {
      }
    })
  }

  onEditClicked(tour: Tour): void {
    this.router.navigate(['/tours', tour.id, 'edit']);
  }

  onAddClicked(): void {
    this.router.navigate(['/tours/new']);
  }

  // tours.component.ts

  publishTour(tour: Tour): void {
    if (!tour.id) return;

    this.service.publishTour(tour.id).subscribe({
      next: () => this.getTours(),
      error: (err) => {
        console.error('Publish failed', err);
        // ovdje možeš staviti snack-bar / alert poruku korisniku
      }
    });
  }

  archiveTour(tour: Tour): void {
    if (!tour.id) return;

    this.service.archiveTour(tour.id).subscribe({
      next: () => this.getTours(),
      error: (err) => {
        console.error('Archive failed', err);
      }
    });
  }

  reactivateTour(tour: Tour): void {
    if (!tour.id) return;

    this.service.reactivateTour(tour.id).subscribe({
      next: () => this.getTours(),
      error: (err) => {
        console.error('Reactivate failed', err);
      }
    });
  }
}

