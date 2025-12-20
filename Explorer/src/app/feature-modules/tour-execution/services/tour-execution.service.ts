import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { environment } from 'src/env/environment';
import { TouristEquipment } from '../models/tourist-equipment.model';
import { Equipment } from '../../administration/models/equipment.model';
import { StartExecutionResult } from '../models/start-execution-result.model';
import { CheckProximityResult } from '../models/check-proximity.model';
import { TourExecution } from '../models/execution.model';

@Injectable({
  providedIn: 'root'
})
export class TouristEquipmentService {

  private readonly baseUrl = 'tourist/execution';

  constructor(private http: HttpClient) { }

  getOwnedEquipment(): Observable<PagedResults<TouristEquipment>> {
    return this.http.get<PagedResults<TouristEquipment>>(environment.apiHost + 'tourist/touristEquipment?page=0&pageSize=0');
  }

  addEquipment(equipmentId: number): Observable<TouristEquipment> {
    const dto: TouristEquipment = {
      equipmentId: equipmentId
    };
    return this.http.post<TouristEquipment>(environment.apiHost + 'tourist/touristEquipment', dto);
  }

  deleteEquipment(id: number): Observable<void> {
    return this.http.delete<void>(environment.apiHost + 'tourist/touristEquipment/' + id);
  }

  getAllEquipment(): Observable<PagedResults<Equipment>> {
    return this.http.get<PagedResults<Equipment>>(environment.apiHost + 'administration/equipment');
  }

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