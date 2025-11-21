import { Component, OnInit } from '@angular/core';
import { TourAuthoringService } from '../tour-authoring.service';
import { Tour } from '../model/tour.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

@Component({
  selector: 'xp-tours',
  templateUrl: './tours.component.html',
  styleUrls: ['./tours.component.css']
})
export class ToursComponent implements OnInit {

  tours: Tour[] = [];
  selectedTour: Tour;
  shouldRenderTourForm: boolean = false;
  shouldEdit: boolean = false;
  authorId: number;
  
  constructor(private service: TourAuthoringService, private authService: AuthService) { }

  ngOnInit(): void {
    this.authorId = this.authService.user$.value.id;
    this.getTours();
  }
  
  deleteTour(id: number): void {
    this.service.deleteTour(id).subscribe({
      next: () => {
        this.getTours();
      },
    })
  }

  getTours(): void {
    this.service.getToursByAuthor(this.authorId).subscribe({
      next: (result: PagedResults<Tour>) => {
        this.tours = result.results;
      },
      error: () => {
      }
    })
  }

  onEditClicked(tour: Tour): void {
    this.selectedTour = tour;
    this.shouldRenderTourForm = true;
    this.shouldEdit = true;
  }

  onAddClicked(): void {
    this.shouldEdit = false;
    this.shouldRenderTourForm = true;
  }

  updateTable(tour: Tour): void {
    if (this.shouldEdit) {
        this.tours = this.tours.map(t => t.id === tour.id ? tour : t);
    } else {
        this.tours = [...this.tours, tour];
    }

    this.shouldRenderTourForm = false;
    this.shouldEdit = false;
  }
}
