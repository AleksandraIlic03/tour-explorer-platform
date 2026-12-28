import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { Router } from '@angular/router';
import { TourDisplay } from 'src/app/feature-modules/tour-display/models/tour-display.model';
import { Tour } from 'src/app/feature-modules/tour-authoring/models/tour.model';
import { TourSaleService } from 'src/app/feature-modules/tour-authoring/services/tour-sales.service';
import { TourPrice } from 'src/app/feature-modules/tour-authoring/models/tour-price.model';
import { TourAuthoringService } from 'src/app/feature-modules/tour-authoring/services/tour-authoring.service';
import { ProfileService } from 'src/app/feature-modules/stakeholders/user-profile/profile.service';
import { PremiumService } from 'src/app/feature-modules/stakeholders/services/premium.service';


@Component({
  selector: 'app-tour-card',
  templateUrl: './tour-card.component.html',
  styleUrls: ['./tour-card.component.css']
})
export class TourCardComponent implements OnChanges {
  @Input() tour!: TourDisplay | Tour;
  @Input() authorTours: boolean;
  @Output() saleChecked = new EventEmitter<{ tourId: number; discount: number }>();

  @Output() editTour = new EventEmitter<Tour>();
  @Output() deleteTour = new EventEmitter<number>();
  @Output() publishTour = new EventEmitter<Tour>();
  @Output() archiveTour = new EventEmitter<Tour>();
  @Output() reactivateTour = new EventEmitter<Tour>();
  @Output() sponsorTour = new EventEmitter<Tour>();

  
 price?: TourPrice;
  authorIsPremium: boolean = false;

  constructor(
    private router: Router,
    private saleService: TourSaleService,
    private tourService: TourAuthoringService,
    private profileService: ProfileService,
    private premiumService: PremiumService
  ) {}

  ngOnChanges(): void {
    if(this.tour.id) {
      this.saleService.getFinalPrice(this.tour.id).subscribe({
        next: (price) => {
          this.price = price;
          this.saleChecked.emit({ tourId: this.tour.id!, discount: price.discountPercentage });
        }
      });
      
      const tour = this.tour;
      if(this.isTourDisplay(tour))
        this.profileService.getPublicProfile(this.tour.authorId).subscribe({
          next: (author) => {
            this.tour = { ...tour, author: `${author.name} ${author.surname}` };
            this.loadAuthorPremiumStatus();
          }
        })
    }
  }

  private loadAuthorPremiumStatus(): void {
    if (this.tour.authorId) {
      this.premiumService.batchGetStatus([this.tour.authorId]).subscribe({
        next: (statusMap) => {
          this.authorIsPremium = statusMap.get(this.tour.authorId) || false;
        },
        error: (err) => {
          console.error('Error loading premium status:', err);
        }
      });
    }
  }

  isTourDisplay(tour: Tour | TourDisplay): tour is TourDisplay {
    return 'averageRating' in tour;
  }

  goToDetail(): void {
    if (this.authorTours) return;

    const from = this.router.url.startsWith('/my-tours') ? 'my-tours' : 'all-tours';
    this.router.navigate(['/public/tours', this.tour.id]);
  }

  getStarArray(rating: number): boolean[] {
    return Array(5).fill(false).map((_, i) => i < Math.round(rating));
  }

  onTourEdit(): void { this.editTour.emit(this.tour as Tour); }
  onTourDelete(): void { this.deleteTour.emit(this.tour.id || 0); }
  onTourPublish(): void { this.publishTour.emit(this.tour as Tour); }
  onTourArchive(): void { this.archiveTour.emit(this.tour as Tour); }
  onTourReactivate(): void { this.reactivateTour.emit(this.tour as Tour); }
  onTourSponsor(): void { this.sponsorTour.emit(this.tour as Tour); }

  isTourWithThumbnail(tour: Tour | TourDisplay): tour is Tour & { thumbnailPath: string } {
    return (tour as any).thumbnailPath !== undefined;
  }

  getThumbnailUrl(): string {
    const id = (this.tour as any).id;
    const path = (this.tour as any).thumbnailPath;

    return this.tourService.getThumbnailUrl(id, path);
  }
}
