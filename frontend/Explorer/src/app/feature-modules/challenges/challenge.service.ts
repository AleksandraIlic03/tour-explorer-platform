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

  createWithFormData(formData: FormData): Observable<Challenge> {
    return this.http.post<Challenge>(this.baseUrl, formData);
  }

  update(challenge: Challenge): Observable<Challenge> {
    return this.http.put<Challenge>(`${this.baseUrl}/${challenge.id}`, challenge);
  }

  updateWithFormData(id: number, formData: FormData): Observable<Challenge> {
    return this.http.put<Challenge>(`${this.baseUrl}/${id}`, formData);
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

  updateLocation(challengeId: number, latitude: number, longitude: number): Observable<void> {
    const url = `${environment.apiHost}tourist/challenge-execution/${challengeId}/update-location`;
    const body = {
      latitude: latitude,
      longitude: longitude
    };

    return this.http.post<void>(url, body);
  }

  getExecutionById(executionId: number): Observable<ChallengeExecution> {
    return this.http.get<ChallengeExecution>(`${environment.apiHost}tourist/challenge-execution/${executionId}`);
  }

  getFullImageUrl(relativeUrl: string): string {
    if (!relativeUrl) return '';
    
    if (relativeUrl.startsWith('http://') || relativeUrl.startsWith('https://')) {
      return relativeUrl;
    }
    
    if (relativeUrl.startsWith('data:')) {
      return relativeUrl;
    }

    // Parse pattern: challenges/{challengeId}/{fileName}
    const parts = relativeUrl.split('/');
    if (parts.length >= 3 && parts[0] === 'challenges') {
      const challengeId = parts[1];
      const fileName = parts.slice(2).join('/');
      return `${this.baseUrl}/${challengeId}/images/${fileName}`;
    }

    const baseUrl = environment.apiHost.replace('/api/', '/');
    const cleanPath = relativeUrl.startsWith('/') ? relativeUrl.substring(1) : relativeUrl;
    return baseUrl + cleanPath;
  }
  private touristBaseUrl = environment.apiHost + 'tourist/challenges';

  createChallengeByTourist(challenge: any): Observable<Challenge> {
    return this.http.post<Challenge>(this.touristBaseUrl, challenge);
  }

  createChallengeByTouristWithFormData(formData: FormData): Observable<Challenge> {
    return this.http.post<Challenge>(this.touristBaseUrl, formData);
  }

  updateChallengeByTourist(challenge: any): Observable<Challenge> {
      return this.http.put<Challenge>(`${this.touristBaseUrl}/${challenge.id}`, challenge);
  }

  updateChallengeByTouristWithFormData(id: number, formData: FormData): Observable<Challenge> {
    return this.http.put<Challenge>(`${this.touristBaseUrl}/${id}`, formData);
  }


  approve(challengeId: number): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${challengeId}/approve`, {});
  }


  reject(challengeId: number): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${challengeId}/reject`, {});
  }

  getMyChallenges(): Observable<Challenge[]> {
    return this.http.get<Challenge[]>(`${environment.apiHost}tourist/challenges/my`);
  }

  getActiveExecution(): Observable<ChallengeExecution | null> {
    return this.http.get<ChallengeExecution | null>(`${environment.apiHost}tourist/challenge-execution/active`);
  }

  getExecutionsByTourist(): Observable<ChallengeExecution[]> {
    return this.http.get<ChallengeExecution[]>(`${environment.apiHost}tourist/challenge-execution`);
  }

}
