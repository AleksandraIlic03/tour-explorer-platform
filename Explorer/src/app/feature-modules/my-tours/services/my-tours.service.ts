import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { TourExecution } from '../../tour-execution/models/execution.model';
import { Tour } from '../../tour-authoring/models/tour.model';
import { Observable, forkJoin, of, catchError } from 'rxjs';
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
            map(tour => ({ ...e, tour })),
            catchError(() => of({ ...e, tour: undefined }))
          )
        );

        return forkJoin(requests).pipe(
          map(results => results.filter(r => r.tour !== undefined))
        );
      })
    );
  }

  getExecutions(): Observable<TourExecution[]> {
    return this.http.get<TourExecution[]>(
      `${this.apiUrl}/tourist/execution`
    );
  }

  getPurchasedTours(touristId: number): Observable<Tour[]> {
    return this.http.get<Tour[]>(`${this.apiUrl}/tourist/tours/${touristId}/purchased`);
  }

  getSessionTours(): Observable<MyTourItem[]> {
  return this.getExecutions().pipe(
    switchMap(executions => {

      const validExecutions = executions.filter(e => e.tourId != null);

      const uniqueTourIds = Array.from(
        new Set(validExecutions.map(e => e.tourId))
      );

      if (uniqueTourIds.length === 0) {
        return of([]);
      }
      const requests = uniqueTourIds.map(id =>
        this.getTourDetails(id).pipe(catchError(() => of(null)))
      );

      return forkJoin(requests).pipe(
        map(tours =>
          tours
            .map((tour, idx) => ({ tour, id: uniqueTourIds[idx] }))
            .filter(x => x.tour != null)
            .map(x => {
              const tour = x.tour as Tour;
              const tourExecutions = validExecutions
                .filter(e => e.tourId === tour.id)
                .sort((a, b) =>
                  new Date(b.startTime!).getTime() -
                  new Date(a.startTime!).getTime()
                );

              return {
                tour,
                executions: tourExecutions,
                hasSession: tourExecutions.length > 0
              } as MyTourItem;
            })
        )
      );
    })
  );
}
  getPurchasedTourItems(touristId: number): Observable<MyTourItem[]> {
    return this.getPurchasedTours(touristId).pipe(
      map(tours =>
        tours.map(tour => ({
          tour,
          hasSession: false
        }))
      )
    );
  }

}

