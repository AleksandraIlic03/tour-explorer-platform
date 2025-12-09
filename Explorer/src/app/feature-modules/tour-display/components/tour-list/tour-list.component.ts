import { Component, OnInit } from '@angular/core';
import { TourDisplayService } from '../../services/tour-display.service';
import { TourDisplay } from '../../models/tour-display.model';
import { forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

@Component({
  selector: 'app-tour-list',
  templateUrl: './tour-list.component.html',
  styleUrls: ['./tour-list.component.css']
})
export class TourListComponent implements OnInit {
  tours: TourDisplay[] = [];

  constructor(private tourService: TourDisplayService) {}

  ngOnInit(): void {
    this.tourService.getAllTours().subscribe(data => {
      this.tours = data.results;
      
      // Load average ratings for all tours
      this.loadAverageRatings();
    });
  }

  private loadAverageRatings(): void {
    const ratingRequests = this.tours.map(tour => 
      this.tourService.getTourReviews(tour.id).pipe(
        map(response => {
          if (response.results && response.results.length > 0) {
            const sum = response.results.reduce((acc, review) => acc + review.grade, 0);
            return { tourId: tour.id, averageRating: sum / response.results.length };
          }
          return { tourId: tour.id, averageRating: undefined };
        }),
        catchError(() => of({ tourId: tour.id, averageRating: undefined }))
      )
    );

    forkJoin(ratingRequests).subscribe(ratings => {
      ratings.forEach(({ tourId, averageRating }) => {
        const tour = this.tours.find(t => t.id === tourId);
        if (tour) {
          tour.averageRating = averageRating;
        }
      });
    });
  }
}
