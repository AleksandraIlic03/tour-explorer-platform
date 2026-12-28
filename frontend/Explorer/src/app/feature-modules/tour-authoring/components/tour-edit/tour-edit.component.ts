import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TourAuthoringService } from '../../services/tour-authoring.service';
import { Tour } from '../../models/tour.model';
import { ToastService } from 'src/app/shared/toasts/toast.service';

@Component({
  selector: 'xp-tour-edit',
  templateUrl: './tour-edit.component.html',
  styleUrls: ['./tour-edit.component.css']
})
export class TourEditComponent implements OnInit {
  tour: Tour | null = null;
  authorId: number = 0;
  isLoading: boolean = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private service: TourAuthoringService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    const tourId = this.route.snapshot.params['id'];
    this.authorId = parseInt(localStorage.getItem('userId') || '0');
    
    if (tourId) {
      this.loadTour(parseInt(tourId));
    } else {
      this.isLoading = false;
    }
  }

  loadTour(tourId: number): void {
    this.service.getTour(tourId).subscribe({
      next: (tour) => {
        this.tour = tour;
        this.authorId = tour.authorId;
        this.isLoading = false;
      },
      error: () => {
        this.toastService.error('Error loading tour');
        this.router.navigate(['/tours']);
      }
    });
  }

  onTourUpdated(tour: Tour): void {
    this.tour = tour;
  }

  onCancel(): void {
    this.router.navigate(['/tours']);
  }
}
