import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/env/environment';
import { PlannerDay } from '../model/planner-day.model';
import { Observable } from 'rxjs';
import { Planner } from '../model/planner.model';
import { OptimizationResult } from '../model/optimization-result.model';
import { PlannerGenerationOptions } from '../model/planner-generation-options.model';

@Injectable({ providedIn: 'root' })
export class PlannerService {

  constructor(private http: HttpClient) {}

  getPlanner(touristId: number): Observable<Planner> {
    return this.http.get<Planner>(`${environment.apiHost}planner/${touristId}`);
  }

  addBlock(touristId: number, date: string, payload: { tourId: number, startTime: string, endTime: string, duration: number, transportType: 'Walking' | 'Bicycle' | 'Car'; }): Observable<PlannerDay> {
     return this.http.post<PlannerDay>(`${environment.apiHost}planner/${touristId}/${date}/timeblocks`, payload );
  }

  removeBlock(touristId: number, date: string, blockId: number): Observable<PlannerDay> {
    return this.http.delete<PlannerDay>(`${environment.apiHost}planner/${touristId}/${date}/timeblocks/${blockId}`);
  }

  rescheduleBlock(touristId: number, date: string, blockId: number, payload: { startTime: string, endTime: string, transportType: 'Walking' | 'Bicycle' | 'Car'; }): Observable<PlannerDay> {
    return this.http.put<PlannerDay>(`${environment.apiHost}planner/${touristId}/${date}/timeblocks/${blockId}`, payload );
  }

  optimizePlanner(touristId: number): Observable<OptimizationResult> {
    return this.http.post<OptimizationResult>(`${environment.apiHost}planner/${touristId}/optimize`, {});
  }

  generatePlan(touristId: number, options: PlannerGenerationOptions): Observable<Planner> {
    return this.http.post<Planner>(`${environment.apiHost}planner/${touristId}/generate`, options);
  }


}
