import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TourDisplayService } from '../../services/tour-display.service';
import { TourDisplay, TourReview } from '../../models/tour-display.model';
import { ShoppingCartService } from 'src/app/feature-modules/marketplace/shopping-cart/shopping-cart.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { catchError, of } from 'rxjs';

@Component({
  selector: 'app-tour-detail',
  templateUrl: './tour-detail.component.html',
  styleUrls: ['./tour-detail.component.css']
})
export class TourDetailComponent implements OnInit {
  tour: TourDisplay | null = null;
  loading = true;
  error: string | null = null;
  touristId: number;
  reviews: TourReview[] = [];
  averageRating: number | null = null;

  constructor(
    private route: ActivatedRoute,
    private tourService: TourDisplayService,
    private router: Router,
    private cartService: ShoppingCartService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadTour();
    this.touristId = this.authService.user$.value.id;
  }

  goBack(): void {
    this.router.navigate(['/public/tours']);
  }

  openKeyPoint(keyPointId: number) {
    if (!this.tour) return;
    this.router.navigate(['/public/tours', this.tour.id, 'keypoints', keyPointId]);
  }

  loadTour(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.error = 'Tour not found';
      this.loading = false;
      return;
    }

    // First load the tour
    this.tourService.getTourById(+id).subscribe({
      next: (tour) => {
        this.tour = tour;
        this.loading = false;
        
        // Then try to load reviews (optional - won't fail if endpoint doesn't exist)
        this.tourService.getTourReviews(+id)
          .pipe(catchError((err) => {
            console.error('Error loading reviews:', err);
            return of({ results: [], totalCount: 0 });
          }))
          .subscribe(response => {
            console.log('Reviews loaded:', response);
            this.reviews = response.results || [];
            
            // Calculate average rating from reviews if not provided by backend
            if (this.reviews.length > 0 && !this.averageRating) {
              const sum = this.reviews.reduce((acc, review) => acc + review.grade, 0);
              this.averageRating = sum / this.reviews.length;
            }
          });
        
        // Try to load average rating (optional - won't fail if endpoint doesn't exist)
        this.tourService.getTourAverageRating(+id)
          .pipe(catchError((err) => {
            console.error('Error loading average rating:', err);
            return of({ averageRating: 0 });
          }))
          .subscribe(result => {
            console.log('Average rating loaded:', result);
            this.averageRating = result?.averageRating || null;
          });
      },
      error: (err) => {
        this.error = 'An error occurred while loading tour';
        this.loading = false;
        console.error('Error loading tour:', err);
      }
    });
  }

  getImageWithPrefix(imageData: string | undefined): string {
    if (!imageData) return '';
    return imageData.startsWith('data:image/') ? imageData : `data:image/jpeg;base64,${imageData}`;
  }

  onImageError(event: any): void {
    console.log('Image failed to load');
    event.target.style.display = 'none';
  }

  startTour(): void {
    if (!this.tour?.id) return;
    this.router.navigate(['/tour-session', this.tour.id]);
  }

  addToCart(): void {
    if (!this.tour?.id) return;
    this.cartService.addToCart(this.touristId, this.tour.id).subscribe();
    this.goBack();
  }

  getStarArray(rating: number): boolean[] {
    return Array(5).fill(false).map((_, i) => i < Math.round(rating));
  }
}
