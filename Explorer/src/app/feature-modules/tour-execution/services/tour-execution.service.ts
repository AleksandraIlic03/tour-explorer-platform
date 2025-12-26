import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { TouristEquipment } from '../models/tourist-equipment.model';
import { Equipment } from '../../administration/models/equipment.model';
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
}