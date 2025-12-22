import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { TourExecution } from '../../tour-execution/model/execution.model';
import { Tour } from '../../tour-authoring/model/tour.model';
import { Observable, forkJoin } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { MyTourItem } from '../models/my-tour-item.model';

@Injectable({ providedIn: 'root' })
export class MyToursService {
  private apiUrl = 'https://localhost:44333/api';

  constructor(private http: HttpClient) {}

  getForUser(): Observable<TourExecution[]> {
    return this.http.get<TourExecution[]>(`${this.apiUrl}/tourist/execution`);
  }

  getTourDetails(tourId: number): Observable<Tour> {
    return this.http.get<Tour>(`${this.apiUrl}/public/tours/${tourId}`);
  }

  getExecutionsWithTours(): Observable<(TourExecution & { tour?: Tour })[]> {
    return this.getForUser().pipe(
      switchMap(executions => {
        const requests = executions.map(e =>
          this.getTourDetails(e.tourId).pipe(
            map(tour => ({ ...e, tour }))
          )
        );
        return forkJoin(requests);
      })
    );
  }

  getExecutions(): Observable<TourExecution[]> {
    return this.http.get<TourExecution[]>(
      `${this.apiUrl}/tourist/execution`
    );
  }

  getPurchasedTours(): Observable<Tour[]> {
    return this.http.get<Tour[]>(`${this.apiUrl}/tourist/execution/purchased`);
  }

  getSessionTours(): Observable<MyTourItem[]> {
    return this.getExecutions().pipe(
      switchMap(executions => {
        const uniqueTourIds = Array.from(
          new Set(executions.map(e => e.tourId))
        );

        const requests = uniqueTourIds.map(id =>
          this.http.get<Tour>(`${this.apiUrl}/public/tours/${id}`)
        );

        return forkJoin(requests).pipe(
          map(tours =>
            tours.map(tour => ({
              tour,
              execution: executions.find(e => e.tourId === tour.id),
              hasSession: true
            }))
          )
        );
      })
    );
  }

  getPurchasedTourItems(): Observable<MyTourItem[]> {
    return this.getPurchasedTours().pipe(
      map(tours =>
        tours.map(tour => ({
          tour,
          hasSession: false
        }))
      )
    );
  }
}

