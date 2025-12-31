import { Component, OnInit } from '@angular/core';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { Router } from '@angular/router';
import { TourDisplayService } from 'src/app/feature-modules/tour-display/services/tour-display.service';
import { TourDisplay } from 'src/app/feature-modules/tour-display/models/tour-display.model';

@Component({
  selector: 'xp-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  user?: User;
  tours: TourDisplay[] = [];
  loading = true;

  constructor(
    private authService: AuthService,
    private router: Router,
    private tourDisplayService: TourDisplayService
  ) { }

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      this.user = user;
    });
    this.loadTours();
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
    if (!tourId) return;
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
}
