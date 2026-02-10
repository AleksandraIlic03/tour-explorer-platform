import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TourDisplayService, RequiredEquipment } from '../../services/tour-display.service';
import { TourDisplay } from '../../models/tour-display.model';
import { ShoppingCartService } from 'src/app/feature-modules/marketplace/shopping-cart/shopping-cart.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { ReviewEdit } from '../../models/review.model';
import { ToastService } from 'src/app/shared/toasts/toast.service';
import { TourPrice } from 'src/app/feature-modules/tour-authoring/models/tour-price.model';
import { forkJoin, switchMap } from 'rxjs';
import { TourSaleService } from 'src/app/feature-modules/tour-authoring/services/tour-sales.service';
import { TourAuthoringService } from 'src/app/feature-modules/tour-authoring/services/tour-authoring.service';
import { ProfileService } from 'src/app/feature-modules/stakeholders/user-profile/profile.service';
import { MatDialog } from '@angular/material/dialog';
import { GiftRecipientDialogComponent } from 'src/app/feature-modules/marketplace/gift-recipient-dialog/gift-recipient-dialog.component';
import { GiftsService } from 'src/app/feature-modules/marketplace/gifts.service';
import { PremiumService } from 'src/app/feature-modules/stakeholders/services/premium.service';


@Component({
  selector: 'app-tour-detail',
  templateUrl: './tour-detail.component.html',
  styleUrls: ['./tour-detail.component.css']
})
export class TourDetailComponent implements OnInit {
  tour: TourDisplay | null = null;
  price?: TourPrice;
  loading = true;
  error: string | null = null;
  touristId: number;
  isPurchased = false;
  backUrl = '/public/tours';
  backLabel = 'Back to All Tours';
  isPremium = false;

  reviewButtonState: number = 0; // 0 - hidden, 1 - add, 2 - edit
  existingReview?: ReviewEdit;

  // Lightbox properties
  lightboxOpen = false;
  lightboxImages: string[] = [];
  lightboxCurrentIndex = 0;
  lightboxCurrentImage = '';

  requiredEquipment: RequiredEquipment[] = [];
  showEquipment = false;
  loadingEquipment = false;
  hasRequiredEquipment = false;

  constructor(
    private route: ActivatedRoute,
    private tourService: TourDisplayService,
    private router: Router,
    private cartService: ShoppingCartService,
    private authService: AuthService,
    private toastService: ToastService,
    private saleService: TourSaleService,
    private profileService: ProfileService,
    private premiumService: PremiumService,
    private tourAuthoringService: TourAuthoringService,
    private dialog: MatDialog,
    private giftsService: GiftsService
  ) { }

  ngOnInit(): void {
    this.touristId = this.authService.user$.value.id;
    const from = this.route.snapshot.queryParamMap.get('from');

    if (from === 'my-tours') {
      this.backUrl = '/my-tours';
      this.backLabel = 'Back to My Tours';
    } else {
      this.backUrl = '/public/tours';
      this.backLabel = 'Back to Explore Tours';
    }

    this.loadTour();

    this.premiumService.getStatus().subscribe({
      next: status => this.isPremium = status,
      error: () => this.isPremium = false
    });

    this.cartService.purchasedTours$.subscribe(purchasedIds => {
      if (this.tour && purchasedIds.includes(this.tour.id)) {
        this.isPurchased = true;
      }
    });

    this.cartService.cartState.subscribe(() => {
      if (this.tour) {
        this.checkIfPurchased(this.tour.id);
      }
    });

    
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

    this.tourService.getTourById(id).pipe(
      switchMap(tour => {
        this.tour = tour;
        return forkJoin({
          price: this.saleService.getFinalPrice(tour.id),
          author: this.profileService.getPublicProfile(tour.authorId)
        });
      }))
      .subscribe({
        next: ({ price, author }) => {
          this.price = price;
          this.tour = { ...this.tour!, author: `${author.name} ${author.surname}` };
          this.loading = false;
          // Check if purchased and review button state
          this.checkIfPurchased(this.tour!.id);
          this.checkReviewButtonState(this.tour!.id);
          this.loadRequiredEquipment(this.tour!.id);
        },
        error: () => {
          this.error = 'Error loading tour';
          this.loading = false;
        }
    });
  }

  get visibleKeyPoints() {
    const kps = this.tour?.keyPoints ?? [];
    if (this.isPurchased) return kps;
    if (this.isPremium) return kps.slice(0, 2);
    return kps.slice(0, 1);
  }

  getImageWithPrefix(imageData: string | undefined, keyPointId?: number): string {
    if (!imageData) return '';

    // If it's a file path (starts with /images/), construct API URL
    if (imageData.startsWith('/images/') && keyPointId) {
      return this.tourService.getKeyPointImageUrl(keyPointId, imageData);
    }

    // Otherwise, treat as base64 data (backwards compatibility)
    return imageData.startsWith('data:image/') ? imageData : `data:image/jpeg;base64,${imageData}`;
  }

  onImageError(event: any): void {
    
    event.target.style.display = 'none';
  }

  startTour(): void {
    if (!this.tour?.id) return;
    this.router.navigate(['/tour-session', this.tour.id]);
  }

  getStarArray(rating: number): boolean[] {
    return Array(5).fill(false).map((_, i) => i < Math.round(rating));
  }

  getReviewAuthorName(review: any): string {
    return review.touristName || review.touristUsername || 'Anonymous Tourist';
  }

  getReviewImageUrl(img: any): string {
    // If img is already a full data URL string
    if (typeof img === 'string') {
      if (img.startsWith('data:image/')) {
        return img;
      }
      // If it's base64 without prefix
      return `data:image/jpeg;base64,${img}`;
    }
    // If img is ReviewImage object with data and contentType
    if (img.data && img.contentType) {
      return `data:${img.contentType};base64,${img.data}`;
    }
    // If img has url property
    if (img.url) {
      return img.url;
    }
    // Fallback
    return '';
  }

  openImageLightbox(review: any, index: number): void {
    this.lightboxImages = [];
    if (review.images && review.images.length > 0) {
      review.images.forEach((img: any) => {
        this.lightboxImages.push(this.getReviewImageUrl(img));
      });
      this.lightboxCurrentIndex = index;
      this.lightboxCurrentImage = this.lightboxImages[index];
      this.lightboxOpen = true;
    }
  }

  closeLightbox(): void {
    this.lightboxOpen = false;
    this.lightboxImages = [];
    this.lightboxCurrentIndex = 0;
    this.lightboxCurrentImage = '';
  }

  nextImage(): void {
    if (this.lightboxCurrentIndex < this.lightboxImages.length - 1) {
      this.lightboxCurrentIndex++;
      this.lightboxCurrentImage = this.lightboxImages[this.lightboxCurrentIndex];
    } else {
      this.lightboxCurrentIndex = 0;
      this.lightboxCurrentImage = this.lightboxImages[0];
    }
  }

  previousImage(): void {
    if (this.lightboxCurrentIndex > 0) {
      this.lightboxCurrentIndex--;
      this.lightboxCurrentImage = this.lightboxImages[this.lightboxCurrentIndex];
    } else {
      this.lightboxCurrentIndex = this.lightboxImages.length - 1;
      this.lightboxCurrentImage = this.lightboxImages[this.lightboxCurrentIndex];
    }
  }

  private checkIfPurchased(tourId: number): void {
    this.tourService.isTourPurchased(tourId, this.touristId).subscribe({
      next: token => {
        this.isPurchased = !!token;
      },
      error: () => {
        this.isPurchased = false;
      }
    });
  }


  onActionButtonClick(): void {
    if (!this.tour?.id) return;

    if (this.isPurchased) this.router.navigate(['/tour-session', this.tour.id]);

    else {
      this.cartService.addToCart(this.touristId, this.tour.id).subscribe({
        next: () => this.toastService.info("Tour added to cart. Please proceed to checkout so you may start the tour"),
        error: err => {
          if (err.status === 409) this.toastService.info('Tour is already in your cart');
          else {
            this.toastService.error('Failed to add tour to cart');
          }
        }
      });
    }
  }

  buyAsGift(): void {
    if (!this.tour) return;

    const ref = this.dialog.open(GiftRecipientDialogComponent, { width: '420px', data: { tourId: this.tour?.id } });
    ref.afterClosed().subscribe(result => {
     
      if (!result || !result.recipientId) return;

     
      this.cartService.addGiftToCart(this.touristId, result.recipientId, this.tour!.id, result.message).subscribe({
        next: () => {
          this.toastService.info('Gift added to cart. Go to your cart and checkout to complete purchase.');
          this.cartService.toggleCart();
        },
        error: err => {
          if (err && err.status === 409) {
            this.toastService.info('This tour is already in your cart as a gift for the selected recipient.');
            this.cartService.toggleCart();
          } else {
            this.toastService.error('Failed to add gift to cart.');
          }
        }
      });
    });
  }

  private checkReviewButtonState(tourId: number): void {
    this.tourService.canReview(tourId, this.touristId).subscribe({
      next: state => {
        this.reviewButtonState = state; // 0 = nema, 1 = može da doda, 2 = može da edituje
        if (state === 2) {
          const review = this.tour?.reviews?.find(r => r.touristID === this.touristId);
          if (review) {
            // Convert to ReviewEdit format if it's TourReview
            if ('touristUsername' in review) {
              this.existingReview = review as ReviewEdit;
            } else {
              // Convert TourReview to ReviewEdit
              this.existingReview = {
                id: review.id,
                grade: review.grade,
                comment: review.comment || '',
                images: review.images?.map(img =>
                  typeof img === 'string' ? { data: img, contentType: 'image/jpeg' } : img
                ),
                reviewTime: review.reviewTime,
                progress: review.progress,
                touristID: review.touristID,
                tourID: review.tourID,
                touristUsername: review.touristName || 'Unknown'
              };
            }
          }
        }
      },
      error: () => {
      }

    });
  }

  private loadRequiredEquipment(tourId: number): void {
    this.loadingEquipment = true;
    this.tourService.getRequiredEquipment(tourId).subscribe({
      next: (r) => {
        this.requiredEquipment = r || [];
        this.showEquipment = this.requiredEquipment.length > 0;
        this.hasRequiredEquipment = this.requiredEquipment.some(e => e.isRequired);
        this.loadingEquipment = false;
      },
      error: (err) => {
        console.error('Failed to load required equipment', err);
        this.requiredEquipment = [];
        this.hasRequiredEquipment = false;
        this.loadingEquipment = false;
      }
    });
  }

  isTourWithThumbnail(tour: TourDisplay): tour is TourDisplay & { thumbnailPath: string } {
    return (tour as any).thumbnailPath !== undefined && !!(tour as any).thumbnailPath;
  }
  getThumbnailUrl(): string {
    if (!this.tour) return '';

    const id = (this.tour as any).id;
    const path = (this.tour as any).thumbnailPath;

    return this.tourAuthoringService.getThumbnailUrl(id, path);
  }


}
