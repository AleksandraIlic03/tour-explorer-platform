import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Tour } from 'src/app/feature-modules/tour-authoring/models/tour.model';
import { TourSearchService } from './services/tour-search.service';
import { PagedResults } from 'src/app/shared/model/paged-results.model';

@Component({
  selector: 'xp-tour-search',
  templateUrl: './tour-search.component.html',
  styleUrls: ['./tour-search.component.css']
})
export class TourSearchComponent implements OnInit {

  selectedLocation: { latitude: number; longitude: number } | null = null;
  tours: Tour[] = [];
  totalCount: number = 0;
  isLoading: boolean = false;
  errorMessage: string = '';
  hasSearched: boolean = false;

  searchForm: FormGroup;

  constructor(private tourSearchService: TourSearchService) {
    this.searchForm = new FormGroup({
      distance: new FormControl('', [
        Validators.required,
        Validators.min(0.1)
      ])
    });
  }

  ngOnInit(): void {
  }

  onLocationSelected(location: { latitude: number; longitude: number }): void {
    this.selectedLocation = location;
    this.errorMessage = '';
  }

  onSearch(): void {
    if (!this.validateInputs()) {
      return;
    }

    const distance = this.searchForm.get('distance')?.value;
    this.isLoading = true;
    this.errorMessage = '';
    this.hasSearched = true;

    this.tourSearchService.searchTours(
      this.selectedLocation!.latitude,
      this.selectedLocation!.longitude,
      distance,
      1,
      10
    ).subscribe({
      next: (result: PagedResults<Tour>) => {
        this.tours = result.results;
        this.totalCount = result.totalCount;
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = 'Error searching for tours. Please try again.';
        this.tours = [];
        this.totalCount = 0;
        this.isLoading = false;
        console.error('Search error:', err);
      }
    });
  }

  private validateInputs(): boolean {
    if (!this.selectedLocation) {
      this.errorMessage = 'Please select a location on the map.';
      return false;
    }

    if (this.searchForm.invalid) {
      if (this.searchForm.get('distance')?.hasError('required')) {
        this.errorMessage = 'Distance is required.';
      } else if (this.searchForm.get('distance')?.hasError('min')) {
        this.errorMessage = 'Distance must be at least 0.1 km.';
      } else {
        this.errorMessage = 'Please enter a valid distance.';
      }
      return false;
    }

    return true;
  }
}

