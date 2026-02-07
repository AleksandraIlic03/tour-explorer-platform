import { Component, OnInit, OnDestroy } from '@angular/core';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { Router } from '@angular/router';
import { TourDisplayService } from 'src/app/feature-modules/tour-display/services/tour-display.service';
import { TourDisplay } from 'src/app/feature-modules/tour-display/models/tour-display.model';
import { StreakService } from 'src/app/feature-modules/stakeholders/services/streak.service';
import { Streak } from '../../stakeholders/models/streak.model';
import { MatSnackBar } from '@angular/material/snack-bar';
import { take } from 'rxjs/internal/operators/take';
import { PremiumService } from '../../stakeholders/services/premium.service';


@Component({
  selector: 'xp-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit, OnDestroy {
  user?: User;
  tours: TourDisplay[] = [];
  loading = true;
  streak?: Streak;
  streakMessage?: string;
  private streakRecordedToday = false;
  isPremium = false;

  // Carousel properties
  carouselImages = [
    'assets/images/uno.png',
    'assets/images/due.png',
    'assets/images/tre.png',
    'assets/images/quattro.png',
    'assets/images/cinque.png'
  ];
  currentSlide = 0;
  private autoPlayInterval: any;

  constructor(
    private authService: AuthService,
    private router: Router,
    private tourDisplayService: TourDisplayService,
    private streakService: StreakService,
    private snackBar: MatSnackBar,
    private premiumService: PremiumService
  ) { }

  ngOnInit(): void {
    
    this.loadTours();
    this.startAutoPlay();
    this.authService.user$.pipe(take(1)).subscribe(user => { 
      this.user = user;

      if (this.user.role !== 'tourist') { return;}

      if (user?.id) {
        const today = new Date().toISOString().split('T')[0];
        const storageKey = `streak_recorded_${user.id}_${today}`;

        if (localStorage.getItem(storageKey)) {
          this.streakService.getMyStreak().subscribe(s => this.streak = s);
          return; 
        }

        this.streakService.getMyStreak().pipe(take(1)).subscribe(streak => {
          this.streak = streak;
          const lastDate = streak.lastActivityDate ? streak.lastActivityDate.toString().split('T')[0] : '';

          if (lastDate !== today) {
            localStorage.setItem(storageKey, 'true');

            const wasEmpty = !streak || streak.currentStreak === 0;

            this.streakService.recordStreak().subscribe({
              next: (updatedStreak) => {
                this.streak = updatedStreak;
                let xpEarned = wasEmpty ? 10 : 7 * updatedStreak.currentStreak;
                this.showStreakToast(updatedStreak, xpEarned);
                // Proveri za nove badge-ove odmah
                setTimeout(() => {
                  const badgeService = (window as any).badgeNotificationService;
                  if (badgeService) badgeService.checkForNewBadges();
                }, 500);
              },
              error: (err) => {
                localStorage.removeItem(storageKey);
                console.error('Streak recording failed', err);
              }
            });
          }
        });
      }
    });

    if(this.user?.id)
      this.premiumService.getStatus().subscribe({
        next: status => this.isPremium = status,
        error: () => this.isPremium = false
      });
  }

  ngOnDestroy(): void {
    this.stopAutoPlay();
  }

  startAutoPlay(): void {
    this.autoPlayInterval = setInterval(() => {
      this.nextSlide();
    }, 5000);
  }

  stopAutoPlay(): void {
    if (this.autoPlayInterval) {
      clearInterval(this.autoPlayInterval);
    }
  }

  nextSlide(): void {
    this.currentSlide = (this.currentSlide + 1) % this.carouselImages.length;
  }

  prevSlide(): void {
    this.currentSlide = this.currentSlide === 0
      ? this.carouselImages.length - 1
      : this.currentSlide - 1;
  }

  goToSlide(index: number): void {
    this.currentSlide = index;
    this.stopAutoPlay();
    this.startAutoPlay();
  }

  loadTours(): void {
    this.tourDisplayService.getAllTours().subscribe({
      next: res => {
        this.tours = res.results.slice(0, 5);
        this.loading = false;
      },
      error: err => {
        console.error('Failed to load tours', err);
        this.loading = false;
      }
    });
  }

  goToTourDetail(tourId: number | undefined): void {
    if (!tourId || this.user?.role !== 'tourist') return;
    this.router.navigate(['/public/tours', tourId]);
  }

  OnTours(): void {
    this.router.navigate(['public/tours']);
  }

  getThumbnailUrl(tour: TourDisplay): string {
    if (tour.thumbnailPath && tour.id) {
      return this.tourDisplayService.getThumbnailUrl(tour.id, tour.thumbnailPath);
    }
    return 'assets/images/uno.png';
  }

  onImageError(event: Event): void {
    const imgElement = event.target as HTMLImageElement;
    imgElement.src = 'assets/images/uno.png';
  }

  getFirstWord(name: string): string {
    return name.split(' ')[0];
  }

  private showStreakToast(streak: Streak, xpEarned: number): void {
    const currentDaysLabel = streak.currentStreak === 1 ? 'day' : 'days';
    
    const message = `Streak Extended! ${streak.currentStreak} ${currentDaysLabel} | 
                    XP Gained: +${xpEarned}`;

    this.snackBar.open(message, 'Close', {
      duration: 5000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['streak-toast'] 
    });
  }


}
