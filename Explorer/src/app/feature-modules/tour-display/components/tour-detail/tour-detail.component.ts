import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TourDisplayService } from '../../services/tour-display.service';
import { TourDisplay } from '../../models/tour-display.model';
import { ShoppingCartService } from 'src/app/feature-modules/marketplace/shopping-cart/shopping-cart.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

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
  isPurchased = false;
  backUrl = '/public/tours';
  backLabel = 'Back to All Tours';

  constructor(
    private route: ActivatedRoute,
    private tourService: TourDisplayService,
    private router: Router,
    private cartService: ShoppingCartService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const from = this.route.snapshot.queryParamMap.get('from');
    if (from === 'my-tours') {
      this.backUrl = '/my-tours';
      this.backLabel = 'Back to My Tours';
    }
    this.touristId = this.authService.user$.value.id;
    this.loadTour();
  }

  goBack(): void {
    this.router.navigate([this.backUrl]);
  }

  openKeyPoint(keyPointId: number) {
    if (!this.tour) return;
    this.router.navigate(['/public/tours', this.tour.id, 'keypoints', keyPointId]);
  }

 loadTour(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.error = 'Tour not found';
      this.loading = false;
      return;
    }

    this.tourService.getTourById(id).subscribe({
      next: tour => {
        this.tour = tour;
        this.loading = false;
        this.checkIfPurchased(tour.id);
      },
      error: err => {
        this.error = 'Error loading tour';
        this.loading = false;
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

  private checkIfPurchased(tourId: number): void {
    this.tourService.isTourPurchased(tourId, this.touristId).subscribe({
      next: _ => {
        this.isPurchased = true;
      },
      error: err => {
        if (err.status === 404) {
          this.isPurchased = false;
        } else {
          console.error('Error checking purchase', err);
          this.isPurchased = false;
        }
      }
    });
  }

  onActionButtonClick(): void {
    if (!this.tour?.id) return;

    if (this.isPurchased) {
      this.router.navigate(['/tour-session', this.tour.id]);
    } else {
      this.cartService.addToCart(this.touristId, this.tour.id).subscribe({
        next: () => {
          alert('Tour added to cart. You can now start it after checkout.');
        },
        error: err => console.error('Error adding to cart', err)
      });
    }
  }

}
