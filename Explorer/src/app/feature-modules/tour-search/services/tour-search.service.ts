import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { Tour } from 'src/app/feature-modules/tour-authoring/models/tour.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';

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
}

