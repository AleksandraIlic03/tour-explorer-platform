import { Component, Input } from '@angular/core';
import { TourDisplay } from '../../models/tour-display.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-tour-card',
  templateUrl: './tour-card.component.html',
  styleUrls: ['./tour-card.component.css']
})
export class TourCardComponent {
  @Input() tour!: TourDisplay;

  constructor(private router: Router) {}

  goToDetail(): void {
    const from = this.router.url.startsWith('/my-tours') ? 'my-tours' : 'all-tours';
    this.router.navigate(['/public/tours', this.tour.id]);
  }

  getStarArray(rating: number): boolean[] {
    return Array(5).fill(false).map((_, i) => i < Math.round(rating));
  }
}
