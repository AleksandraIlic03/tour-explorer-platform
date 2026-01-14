import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { Tour } from 'src/app/feature-modules/tour-authoring/models/tour.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { TourSearchHistory } from '../models/tour-search-history.model';

@Injectable({
  providedIn: 'root'
})
export class TourSearchService {

  constructor(private http: HttpClient) { }

  searchTours(
    latitude: number,
    longitude: number,
    distance: number,
    page: number = 1,
    pageSize: number = 10,
    difficulty?: string,
    priceMin?: number,
    priceMax?: number,
    tags?: string[],
    sortBy?: string
  ): Observable<PagedResults<Tour>> {
    let params = new HttpParams()
      .set('latitude', latitude.toString())
      .set('longitude', longitude.toString())
      .set('distance', distance.toString())
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    if (difficulty) {
      params = params.set('difficulty', difficulty);
    }

    if (priceMin !== undefined && priceMin !== null) {
      params = params.set('priceMin', priceMin.toString());
    }

    if (priceMax !== undefined && priceMax !== null) {
      params = params.set('priceMax', priceMax.toString());
    }

    if (tags && tags.length > 0) {
      tags.forEach(tag => {
        params = params.append('tags', tag);
      });
    }

    if (sortBy) {
      params = params.set('sortBy', sortBy);
    }

    return this.http.get<PagedResults<Tour>>(
      environment.apiHost + 'tours/search',
      { params }
    );
  }

  saveSearchHistory(searchHistory: TourSearchHistory): Observable<TourSearchHistory> {
    return this.http.post<TourSearchHistory>(
      environment.apiHost + 'tourist/search/history',
      searchHistory
    );
  }

  getSearchHistory(touristId: number): Observable<TourSearchHistory[]> {
    return this.http.get<TourSearchHistory[]>(
      environment.apiHost + `tourist/search/history/${touristId}`
    );
  }

  deleteSearchHistory(id: number): Observable<void> {
    return this.http.delete<void>(
      environment.apiHost + `tourist/search/history/${id}`
    );
  }

  deleteAllSearchHistory(touristId: number): Observable<void> {
    return this.http.delete<void>(
      environment.apiHost + `tourist/search/history/all/${touristId}`
    );
  }
}

