import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { KeyPointDisplay } from '../../models/tour-display.model';
import { TourDisplayService } from '../../services/tour-display.service';

@Component({
  selector: 'app-keypoint-detail',
  templateUrl: './keypoint-detail.component.html',
  styleUrls: ['./keypoint-detail.component.css']
})
export class KeyPointDetailComponent implements OnInit {
  keyPoint: KeyPointDisplay | null = null;
  loading = true;
  errorMessage: string | null = null;
  lightboxOpen = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private service: TourDisplayService
  ) {}

  ngOnInit(): void {
    this.loadKeyPoint();
  }

  loadKeyPoint(): void {
    const tourId = Number(this.route.snapshot.paramMap.get('tourId'));
    const keyPointId = Number(this.route.snapshot.paramMap.get('keyPointId'));

    if (!tourId || !keyPointId) {
      this.errorMessage = 'Invalid tour or keypoint ID';
      this.loading = false;
      return;
    }

    this.service.getKeyPoint(tourId, keyPointId).subscribe({
      next: (kp) => {
        this.keyPoint = kp;
        this.loading = false;
      },
      error: (err) => {
        this.errorMessage = err.message;
        this.loading = false;
      }
    });
  }

  getImageWithPrefix(imageData: string | undefined): string {
    if (!imageData) return '';

    // If it's a file path (starts with /images/), construct API URL
    if (imageData.startsWith('/images/')) {
      return this.service.getKeyPointImageUrl(this.keyPoint?.id || 0, imageData);
    }

    // Otherwise, treat as base64 data (backwards compatibility)
    return imageData.startsWith('data:image/') ? imageData : `data:image/jpeg;base64,${imageData}`;
  }

  onImageError(event: any): void {
    event.target.style.display = 'none';
  }

  goBack(): void {
    const tourId = this.route.snapshot.paramMap.get('tourId');
    this.router.navigate(['/public/tours', tourId]);
  }

  openLightbox(): void {
    this.lightboxOpen = true;
  }

  closeLightbox(): void {
    this.lightboxOpen = false;
  }
}
