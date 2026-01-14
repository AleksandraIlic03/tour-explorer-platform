import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { StartExecutionResult } from '../models/start-execution-result.model';
import { CheckProximityResult } from '../models/check-proximity.model';
import { TourExecution } from '../models/execution.model';

@Injectable({
  providedIn: 'root'
})
export class TourExecutionService {

  private readonly baseUrl = 'tourist/execution';

  constructor(private http: HttpClient) { }

  start(tourId: number): Observable<StartExecutionResult> {
    return this.http.post<StartExecutionResult>(environment.apiHost + `${this.baseUrl}/start/${tourId}`, {});
  }

  checkProximity(executionId: number, location: { latitude: number; longitude: number }): Observable<CheckProximityResult> {
    return this.http.post<CheckProximityResult>(environment.apiHost + `${this.baseUrl}/check-proximity/${executionId}`, location);
  }

  complete(executionId: number): Observable<void> {
    return this.http.post<void>(environment.apiHost + `${this.baseUrl}/complete/${executionId}`, {});
  }

  abandon(executionId: number): Observable<void> {
    return this.http.post<void>(environment.apiHost + `${this.baseUrl}/abandon/${executionId}`, {});
  }

  getExecution(executionId: number): Observable<TourExecution> {
    return this.http.get<TourExecution>(environment.apiHost + `${this.baseUrl}/${executionId}`);
  }

  getFullKeypointImageUrl(imagePath: string): string {
    if (!imagePath) return '';
    if (imagePath.startsWith('data:')) return imagePath;
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) return imagePath;

    const parts = imagePath.split('/');
    if (parts.length >= 3 && parts[0] === 'keypoints') {
      const keyPointId = parts[1];
      const fileName = parts.slice(2).join('/');
      return `${environment.apiHost}tours/${keyPointId}/keypoints/images/${fileName}`;
    }

    const baseUrl = environment.apiHost.replace('/api/', '/');
    const cleanPath = imagePath.startsWith('/') ? imagePath.substring(1) : imagePath;
    return baseUrl + cleanPath;
  }


}