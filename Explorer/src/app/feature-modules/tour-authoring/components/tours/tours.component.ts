import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TourAuthoringService } from '../../services/tour-authoring.service';
import { Tour } from '../../models/tour.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastService } from 'src/app/shared/toasts/toast.service';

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
    private router: Router,
    private toastService: ToastService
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

  publishTour(tour: Tour): void {
    if (!tour.id) return;

    // 1) Frontend validacija prije poziva backa
    const errors = this.validateTourForPublish(tour);
    if (errors.length > 0) {
      const message =
        'Tour cannot be published. Please fix the following:\n' +
        errors.map(e => e).join('\n');

      this.toastService.error(message, 8000);
      return; // NE zovemo backend → nema exception-a
    }

    // 2) Ako je sve ok, pozovi backend
    this.service.publishTour(tour.id).subscribe({
      next: () => {
        this.toastService.success('Tour was successfully published.');
        this.getTours();
      },
      error: (err) => {
        console.error('Publish failed', err);
        // ovde možeš ostaviti fallback poruku ako ipak nešto krene po zlu na serveru
        this.toastService.error('Publishing failed on server. Please try again.');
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

  private validateTourForPublish(tour: Tour): string[] {
    const errors: string[] = [];

    // 1) Osnovni podaci
    if (!tour.name || tour.name.trim().length === 0) {
      errors.push('Name is required.');
    }
    if (!tour.description || tour.description.trim().length === 0) {
      errors.push('Description is required.');
    }
    if (!tour.difficulty) {
      errors.push('Difficulty is required.');
    }
    if (!tour.tags || tour.tags.length === 0) {
      errors.push('At least one tag is required.');
    }

    // 2) Bar dve ključne tačke
    if (!tour.keyPoints || tour.keyPoints.length < 2) {
      errors.push('At least 2 key points are required.');
    }

    // 3) Bar jedno trajanje (walking / bicycle / car)
    const hasDuration =
      tour.durations &&
      tour.durations.some(d => d.durationMinutes && d.durationMinutes > 0);

    if (!hasDuration) {
      errors.push('At least one duration (walking, bicycle or car) must be defined.');
    }

    return errors;
  }
}

