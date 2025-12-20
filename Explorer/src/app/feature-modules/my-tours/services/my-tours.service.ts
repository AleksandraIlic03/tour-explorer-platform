import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { TourExecution } from '../../tour-execution/models/execution.model';
import { Tour } from '../../tour-authoring/models/tour.model';
import { Observable, forkJoin } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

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
}
