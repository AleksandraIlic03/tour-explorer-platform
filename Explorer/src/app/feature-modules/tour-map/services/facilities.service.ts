import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Monument } from '../../administration/models/monument.model';
import { Facility } from '../../administration/models/facility.model';
import { environment } from 'src/env/environment';

@Injectable({
  providedIn: 'root'
})
export class FacilitiesService {

  constructor(private http: HttpClient) {}

  getAllFacilities(): Observable<Facility[]> {
     return this.http.get<Facility[]>(`${environment.apiHost}administration/facility/public`);
  }
}