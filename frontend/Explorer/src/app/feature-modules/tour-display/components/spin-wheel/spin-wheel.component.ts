import { Component, OnInit, Input, OnChanges, SimpleChanges, Output, EventEmitter, Inject } from '@angular/core';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { TourDisplayService } from '../../services/tour-display.service';
import { TourDisplay } from '../../models/tour-display.model';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { ToastService } from 'src/app/shared/toasts/toast.service';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'xp-spin-wheel',
  templateUrl: './spin-wheel.component.html',
  styleUrls: ['./spin-wheel.component.css']
})
export class SpinWheelComponent implements OnInit, OnChanges {
  @Output() tourViewed = new EventEmitter<void>();
  
  canSpin : boolean;
  tours: TourDisplay[] = [];
  isSpinning = false;
  rotation = 0;
  wonTour: TourDisplay | null = null;
  user: User | undefined;
  isPremiumUser = false;
  showWinner = false;

  constructor(
    private tourDisplayService: TourDisplayService,
    private router: Router,
    private snackBar: MatSnackBar,
    private toastService: ToastService,
    private authService: AuthService,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      this.user = user;
    });
    this.isPremiumUser = true; 
    this.loadTours();

    this.canSpin = this.data.canSpin;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['canSpin'] && changes['canSpin'].currentValue !== undefined) {
      this.canSpin = changes['canSpin'].currentValue;
    }
  }

  loadTours(): void {
    this.tourDisplayService.getAllTours().subscribe({
      next: res => {
        this.tours = res.results.filter(t => t.status === 'Published').slice(0, 8); // Max 8 tours for wheel
      },
      error: err => console.error('Failed to load tours', err)
    });
  }

  spinWheel(): void {
    if (this.isSpinning) {
      return;
    }
    this.isSpinning = true;
    this.tourDisplayService.spinPremiumWheel().subscribe({
      next: (tour: TourDisplay) => {
        this.wonTour = tour;
        let tourIndex = this.tours.findIndex(t => t.id === tour.id);
        if (tourIndex === -1) {
          tourIndex = Math.floor(Math.random() * this.tours.length);
        }
        const segmentAngle = 360 / this.tours.length;
        const targetRotation = 360 * 5 + (tourIndex * segmentAngle) + (segmentAngle / 2);
        this.rotation = targetRotation;
        setTimeout(() => {
          this.isSpinning = false;
          this.canSpin = false;
          this.showWinner = true;
        }, 4000);
      },
      error: err => {
        this.isSpinning = false;
        if (err?.error?.message === 'Premium wheel already used this month.' || err.status === 400) {
          this.toastService.error('You have already used your spin for this month. Come back next month for another chance to win a free tour');
          this.canSpin = false;
        } else if (err.status === 403) {
          this.toastService.error('Premium membership required to spin the wheel');
        } else {
          this.toastService.error('Failed to spin the wheel. Try again');
        }
      }
    });
  }

  viewTour(): void {
    if (this.wonTour && this.wonTour.id) {
      const tourId = this.wonTour.id;
      this.showWinner = false;
      this.wonTour = null;
      this.router.navigate(['/public/tours', tourId]);
      this.tourViewed.emit();
    }
  }

  closeWinner(): void {
    this.showWinner = false;
    this.wonTour = null;
  }

  showWinDialog(): void {
    if (this.wonTour) {
      this.snackBar.open(`Congratulations! You won: ${this.wonTour.name}`, 'View Tour', { 
        duration: 8000 
      }).onAction().subscribe(() => {
        if (this.wonTour?.id) {
          this.router.navigate(['/public/tours', this.wonTour.id]);
        }
      });
    }
  }

  getWheelSegments(): number[] {
    return Array.from({ length: this.tours.length }, (_, i) => i);
  }

  getSegmentRotation(index: number): number {
    const segmentAngle = 360 / this.tours.length;
    return index * segmentAngle;
  }

  getTourName(index: number): string {
    return this.tours[index]?.name || '';
  }

  getSegmentPath(index: number): string {
    const cx = 150;
    const cy = 150;
    const r = 142;
    const angle = 360 / this.tours.length;
    const startAngle = (index * angle - 90) * Math.PI / 180;
    const endAngle = ((index + 1) * angle - 90) * Math.PI / 180;
    
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    
    return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`;
  }

  getTextX(index: number): number {
    const cx = 150;
    const r = 95;
    const angle = (360 / this.tours.length) * index + (360 / this.tours.length / 2) - 90;
    return cx + r * Math.cos(angle * Math.PI / 180);
  }

  getTextY(index: number): number {
    const cy = 150;
    const r = 95;
    const angle = (360 / this.tours.length) * index + (360 / this.tours.length / 2) - 90;
    return cy + r * Math.sin(angle * Math.PI / 180);
  }

  getTextRotation(index: number): number {
    return (360 / this.tours.length) * index + (360 / this.tours.length / 2);
  }

  isDisabled() {
    return !this.canSpin || this.isSpinning || this.tours.length === 0;
  }
}
