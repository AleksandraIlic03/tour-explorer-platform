import { Component, OnInit } from '@angular/core';
import { Rating } from '../../stakeholders/model/rating.model';
import { RatingsService } from '../../stakeholders/ratings.service';

@Component({
  selector: 'app-ratings-overview',
  templateUrl: './ratings-overview.component.html',
  styleUrls: ['./ratings-overview.component.css']
})
export class RatingsOverviewComponent implements OnInit {
  ratings: Rating[] = [];

  constructor(private ratingsService: RatingsService) { }

  ngOnInit(): void {
    this.loadRatings();
  }

  loadRatings(): void {
    console.log('Admin - loadRatings pozvano');
    this.ratingsService.getAll().subscribe({
      next: (r) => {
        console.log('Admin - primljene ocene:', r);
        console.log('Admin - broj ocena:', r?.length);
        this.ratings = r || [];
        console.log('Admin - this.ratings postavljen na:', this.ratings);
      },
      error: (err) => {
        console.error('Admin - greška pri učitavanju ocena:', err);
        this.ratings = [];
      }
    });
  }

  getAverageScore(): number {
    if (this.ratings.length === 0) return 0;
    const sum = this.ratings.reduce((acc, r) => acc + r.score, 0);
    return Math.round((sum / this.ratings.length) * 100) / 100;
  }
}
