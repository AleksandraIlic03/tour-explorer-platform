import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { TourProblem } from './model/tour-problem.model';

@Injectable({
  providedIn: 'root'
})
export class TourProblemService {

  constructor(private http: HttpClient) { }

  getProblems(page: number, pageSize: number): Observable<PagedResults<TourProblem>> {
    return this.http.get<PagedResults<TourProblem>>(
      `${environment.apiHost}tourist/problemreporting?page=${page}&pageSize=${pageSize}`
    );
  }

  createProblem(problem: TourProblem): Observable<TourProblem> {
    return this.http.post<TourProblem>(
      `${environment.apiHost}tourist/problemreporting`,
      problem
    );
  }

  updateProblem(problem: TourProblem): Observable<TourProblem> {
    return this.http.put<TourProblem>(
      `${environment.apiHost}tourist/problemreporting/${problem.id}`,
      problem
    );
  }

  deleteProblem(id: number): Observable<void> {
    return this.http.delete<void>(
      `${environment.apiHost}tourist/problemreporting/${id}`
    );
  }
}
