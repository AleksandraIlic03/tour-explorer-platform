import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { TourRequest } from './model/tour-request.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';

@Injectable({
  providedIn: 'root'
})
export class TourRequestService {

  constructor(private http: HttpClient) { }

  getRequests(page: number, pageSize: number): Observable<PagedResults<TourRequest>> {
    return this.http.get<PagedResults<TourRequest>>(environment.apiHost + 'tourist/tour-request');
  }

  createRequest(request: TourRequest): Observable<TourRequest> {
    return this.http.post<TourRequest>(environment.apiHost + 'tourist/tour-request', request);
  }
  
  getAllAuthors(): Observable<any[]> {
    return this.http.get<any[]>(environment.apiHost + 'tourist/tour-request/authors');
  }
}