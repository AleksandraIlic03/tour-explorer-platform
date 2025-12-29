import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { Challenge } from './challenge.model';
import { ChallengeExecution } from './challenge-execution.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';

@Injectable({
  providedIn: 'root'
})
export class ChallengeService {
  private baseUrl = environment.apiHost + 'administration/challenge';

  constructor(private http: HttpClient) { }

  getAll(page: number, pageSize: number): Observable<PagedResults<Challenge>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());
    
    return this.http.get<PagedResults<Challenge>>(this.baseUrl, { params });
  }

  create(challenge: Challenge): Observable<Challenge> {
    return this.http.post<Challenge>(this.baseUrl, challenge);
  }

  update(challenge: Challenge): Observable<Challenge> {
    return this.http.put<Challenge>(`${this.baseUrl}/${challenge.id}`, challenge);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  // Tourist endpoints
  getAllForTourist(): Observable<Challenge[]> {
    return this.http.get<Challenge[]>(environment.apiHost + 'tourist/challenges');
  }

  getChallengeById(challengeId: number): Observable<Challenge> {
    return this.http.get<Challenge>(`${environment.apiHost}tourist/challenges/${challengeId}`);
  }

  startChallenge(challengeId: number): Observable<ChallengeExecution> {
    return this.http.post<ChallengeExecution>(`${environment.apiHost}tourist/challenge-execution/start/${challengeId}`, {challengeId});
  }

  completeChallenge(executionId: number): Observable<any> {
    return this.http.put<any>(`${environment.apiHost}tourist/challenge-execution/complete/${executionId}`, {});
  }

  abandonChallenge(executionId: number): Observable<any> {
    return this.http.put<any>(`${environment.apiHost}tourist/challenge-execution/abandon/${executionId}`, {});
  }

  getTouristActiveChallenges(): Observable<ChallengeExecution[]> {
    return this.http.get<ChallengeExecution[]>(`${environment.apiHost}tourist/challenge-execution/my-executions`);
  }
}
