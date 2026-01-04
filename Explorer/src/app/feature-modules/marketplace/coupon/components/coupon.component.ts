import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { CouponService } from '../coupon.service';
import { Coupon } from '../model/coupon.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { TourAuthoringService } from 'src/app/feature-modules/tour-authoring/services/tour-authoring.service';
import { Tour } from 'src/app/feature-modules/tour-authoring/models/tour.model';

@Component({
  selector: 'xp-coupon',
  templateUrl: './coupon.component.html',
  styleUrls: ['./coupon.component.css'],
  encapsulation: ViewEncapsulation.None
})
export class CouponComponent implements OnInit {

  coupons: Coupon[] = [];

  selectedCoupon: Coupon | null = null;

  shouldRenderForm = false;
  shouldEdit = false;

  authorId!: number;

  availableTours: Tour[] = [];

  constructor(
    private couponService: CouponService,
    private authService: AuthService,
    private tourService: TourAuthoringService
  ) {}

  ngOnInit(): void {
    this.authorId = this.authService.user$.value.id;
    
    this.loadAuthorTours();
  }

   loadAuthorTours(): void {
    this.tourService.getToursByAuthor(this.authorId).subscribe({
      next: (res) => {
        this.availableTours = res.results; 
      
        this.couponService.getByAuthor(this.authorId).subscribe({
          next: (result) => {
            this.coupons = result.map(coupon => {
              const tour = this.availableTours.find(t => t.id === coupon.tourId);
              return {
                ...coupon,
                tourName: tour ? tour.name : null
              };
            });
          },
          error: (err) => console.error('Failed to load coupons', err)
        });
      
      },
      error: (err) => console.error('Failed to load tours', err)
    });
  }

  getCoupons(): void {
    this.couponService.getByAuthor(this.authorId).subscribe({
      next: (result) => this.coupons = result,
      error: (err) => console.error('Failed to load coupons', err)
    });
  }

  getTourName(tourId: number | null): string {
  if (!tourId) return 'All tours';
  const tour = this.availableTours.find(t => t.id === tourId);
  return tour ? tour.name : 'Unknown tour';
}

  onAddClicked(): void {
    this.shouldEdit = false;
    this.selectedCoupon = {
      id: 0,
      code: '',
      percentage: 0,
      expirationDate: new Date().toISOString(),
      authorId: this.authorId,
      tourId: null
    };
    this.shouldRenderForm = true;
  }

  onEditClicked(coupon: Coupon): void {
    this.shouldEdit = true;
    this.selectedCoupon = { ...coupon };
    this.shouldRenderForm = true;
  }

  saveCoupon(): void {
    if (!this.selectedCoupon) return;


    if (this.shouldEdit) {
      this.couponService.update(this.selectedCoupon).subscribe({
        next: () => { this.getCoupons(); this.cancelForm(); },
        error: (err) => console.error('Failed to update coupon', err)
      });
    } else {
      this.couponService.create(this.selectedCoupon).subscribe({
        next: () => { this.getCoupons(); this.cancelForm(); },
        error: (err) => console.error('Failed to create coupon', err)
      });
    }
  }

  deleteCoupon(couponId: number): void {
    if (!confirm('Are you sure you want to delete this coupon?')) return;

    this.couponService.delete(couponId).subscribe({
      next: () => {
        this.getCoupons();
        this.cancelForm();
      },
      error: (err) => console.error('Failed to delete coupon', err)
    });
  }

  cancelForm(): void {
    this.shouldRenderForm = false;
    this.shouldEdit = false;
    this.selectedCoupon = null;
  }

}
