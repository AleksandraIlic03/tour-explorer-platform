import { Component, OnInit } from '@angular/core';
import { Rating } from '../../../stakeholders/models/rating.model';
import { RatingsService } from '../../../stakeholders/services/ratings.service';

@Component({
  selector: 'app-ratings-overview',
  templateUrl: './ratings-overview.component.html',
  styleUrls: ['./ratings-overview.component.css']
})
export class RatingsOverviewComponent implements OnInit {
  ratings: Rating[] = [];
  isLoading: boolean = false;

  constructor(private ratingsService: RatingsService) { }

  ngOnInit(): void {
    this.loadRatings();
  }

  loadRatings(): void {
    this.isLoading = true;
    this.ratingsService.getAll().subscribe({
      next: (r) => {
        this.ratings = r || [];
        this.isLoading = false;
      },
      error: (err) => {
        this.ratings = [];
        this.isLoading = false;
      }
    });
  }

  getAverageScore(): number {
    if (this.ratings.length === 0) return 0;
    const sum = this.ratings.reduce((acc, r) => acc + r.score, 0);
    return Math.round((sum / this.ratings.length) * 100) / 100;
  }
}
