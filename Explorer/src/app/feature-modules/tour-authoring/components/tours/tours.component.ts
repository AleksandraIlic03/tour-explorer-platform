import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TourAuthoringService } from '../../services/tour-authoring.service';
import { Tour } from '../../models/tour.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { ToastService } from 'src/app/shared/toasts/toast.service';
import { TourCreationQuota } from '../../models/tour-creation-quota.model';

@Component({
  selector: 'xp-tours',
  templateUrl: './tours.component.html',
  styleUrls: ['./tours.component.css']
})
export class ToursComponent implements OnInit {
  tours: Tour[] = [];
  authorId: number;
  selectedTour?: Tour;
  isChatOpen = false;
  tourNames: string[] = [];
  creationQuota?: TourCreationQuota;
  createButtonTooltip: string = '';
  
  constructor(
    private service: TourAuthoringService, 
    private authService: AuthService,
    private router: Router,
    private toastService: ToastService
  ) { }

  ngOnInit(): void {
    this.authorId = this.authService.user$.value.id;
    this.getTours();
    this.getCreationQuota();
  }
  
  deleteTour(id: number): void {
    this.service.deleteTour(id).subscribe({
      next: () => this.getTours()
    })
  }

  getTours(): void {
    this.service.getToursByAuthor(this.authorId).subscribe({
      next: (result: PagedResults<Tour>) => {
        this.tours = result.results 
        this.tourNames = this.tours.map(t => t.name);
      }
    })
  }

  getCreationQuota(): void {
    this.service.getCreationQuota().subscribe({
      next: (quota: TourCreationQuota) => {
        this.creationQuota = quota;
        this.updateCreateButtonTooltip();
      },
      error: (err) => {
        console.error('Failed to fetch creation quota', err);
      }
    });
  }

  updateCreateButtonTooltip(): void {
    if (this.creationQuota && !this.creationQuota.canCreate && this.creationQuota.resetAt) {
      const resetDate = new Date(this.creationQuota.resetAt);
      const formattedDate = resetDate.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
      this.createButtonTooltip = `Tour creation limit reached for this week. Limit resets on: ${formattedDate}`;
    } else {
      this.createButtonTooltip = 'Create a new tour';
    }
  }

  onEditClicked(tour: Tour): void {
    this.router.navigate(['/tours', tour.id, 'edit']);
  }

  onAddClicked(): void {
    this.router.navigate(['/tours/new']);
  }

  onSalesClicked(): void {
    this.router.navigate(['/tours/sales']);
  }

  publishTour(tour: Tour): void {
    if (!tour.id) return;

    const errors = this.validateTourForPublish(tour);
    if (errors.length > 0) {
      const message = 'Tour cannot be published. Please fix the following:\n' + errors.map(e => e).join('\n');
      this.toastService.error(message, 8000);
      return;
    }

    this.service.publishTour(tour.id).subscribe({
      next: () => {
        this.toastService.success('Tour was successfully published');
        this.getTours();
      },
      error: (err) => {
        this.toastService.error('Publishing failed on server. Please try again');
      }
    });
  }

  archiveTour(tour: Tour): void {
    if (!tour.id) return;

    this.service.archiveTour(tour.id).subscribe({
      next: () => this.getTours(),
      error: (err) => {}
    });
  }

  reactivateTour(tour: Tour): void {
    if (!tour.id) return;

    this.service.reactivateTour(tour.id).subscribe({
      next: () => this.getTours(),
      error: (err) => {}
    });
  }

  onTourSponsor(tour: Tour): void {
    if (!tour.id) return;
    this.router.navigate(['/tours', tour.id, 'sponsor']);
  }

  onTourSelected(tour: Tour) {
    this.selectedTour = tour;
  }

  onChatToggled(isOpen: boolean): void {
    this.isChatOpen = isOpen;
  }

  private validateTourForPublish(tour: Tour): string[] {
    const errors: string[] = [];

    if (!tour.name || tour.name.trim().length === 0) errors.push('Name is required');

    if (!tour.description || tour.description.trim().length === 0) errors.push('Description is required');

    if (!tour.difficulty) errors.push('Difficulty is required');

    if (!tour.tags || tour.tags.length === 0) errors.push('At least one tag is required');

    if (!tour.keyPoints || tour.keyPoints.length < 2) errors.push('At least 2 key points are required');

    const hasDuration = tour.durations && tour.durations.some(d => d.durationMinutes && d.durationMinutes > 0);

    if (!hasDuration) errors.push('At least one duration (walking, bicycle or car) must be defined');

    return errors;
  }
}
