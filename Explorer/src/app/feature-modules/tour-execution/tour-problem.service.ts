import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { TourProblem, Comment, CreateCommentDto } from './model/tour-problem.model';
import { TokenStorage } from 'src/app/infrastructure/auth/jwt/token.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class TourProblemService {

  constructor(
    private http: HttpClient,
    private tokenStorage: TokenStorage
  ) { }

  getProblems(page: number, pageSize: number): Observable<PagedResults<TourProblem>> {
    const token = this.tokenStorage.getAccessToken();
    if (!token) {
      throw new Error('JWT token not found');
    }

    return this.http.get<PagedResults<TourProblem>>(
      `${environment.apiHost}tourist/problemreporting?page=${page}&pageSize=${pageSize}`,
      { headers: { Authorization: `Bearer ${token}` } }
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

  getComments(problemId: number): Observable<Comment[]> {
    return this.http.get<Comment[]>(
      `${environment.apiHost}tourist/problemreporting/${problemId}/comments`
    );
  }

  addComment(problemId: number, dto: CreateCommentDto): Observable<Comment> {
    return this.http.post<Comment>(
      `${environment.apiHost}tourist/problemreporting/${problemId}/comments`,
      dto
    );
  }

  markResolved(id: number, isResolved: boolean) {
    return this.http.put(`${environment.apiHost}tourist/problemreporting/${id}/problem-resolved?isResolved=${isResolved}`, {});
  }

  getProblemById(id: number): Observable<TourProblem> {
    const token = this.tokenStorage.getAccessToken();
    if (!token) throw new Error('JWT token not found');

    return this.http.get<TourProblem>(
      `${environment.apiHost}tourist/problemreporting/${id}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
  }

  setDeadline(problemId: number, deadline: Date): Observable<TourProblem> {
    return this.http.put<TourProblem>(
      `${environment.apiHost}tourist/problemreporting/${problemId}/deadline`,
      { deadline: deadline.toISOString() }
    );
  }

  closeTour(tourId: number) {
    return this.http.post(`${environment.apiHost}admin/tours/${tourId}/close`, {});
  }

  getTourStatus(tourId: number) {
    const token = this.tokenStorage.getAccessToken();
    if (!token) throw new Error('JWT token not found');

    return this.http.get<{ status: string | number }>(
      `${environment.apiHost}admin/tours/${tourId}/tour-status`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
  }

  getUserCompletedTours(userId: number): Observable<{ tourId: number, name: string }[]> {
    return this.http.get<{ tourId: number, name: string }[]>(
      `${environment.apiHost}tourist/problemreporting/${userId}/completed-tours`
    );
  }

}
