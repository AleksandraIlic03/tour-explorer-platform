import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Tour } from 'src/app/feature-modules/tour-authoring/models/tour.model';
import { KeyPoint } from 'src/app/feature-modules/tour-authoring/models/key-point.model';

export interface TourSearchState {
  selectedLocation: { latitude: number; longitude: number } | null;
  tours: Tour[];
  totalCount: number;
  hasSearched: boolean;
  searchFormValues: {
    distance: number | null;
    difficulty: string | null;
    priceMin: number | null;
    priceMax: number | null;
    tags: string[];
    sortBy: string | null;
  };
  tourDistanceMap: { [key: number]: number };
  tourNearestKeyPointMap: { [key: number]: KeyPoint };
}

@Injectable({
  providedIn: 'root'
})
export class TourSearchStateService {
  private initialState: TourSearchState = {
    selectedLocation: null,
    tours: [],
    totalCount: 0,
    hasSearched: false,
    searchFormValues: {
      distance: null,
      difficulty: null,
      priceMin: null,
      priceMax: null,
      tags: [],
      sortBy: null
    },
    tourDistanceMap: {},
    tourNearestKeyPointMap: {}
  };

  private stateSubject = new BehaviorSubject<TourSearchState>(this.initialState);
  public state$ = this.stateSubject.asObservable();

  getState(): TourSearchState {
    return this.stateSubject.value;
  }

  setState(state: TourSearchState): void {
    this.stateSubject.next(state);
  }

  clearState(): void {
    this.stateSubject.next(this.initialState);
  }
}

