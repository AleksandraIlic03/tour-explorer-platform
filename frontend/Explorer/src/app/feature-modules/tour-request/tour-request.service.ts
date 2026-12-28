import { HttpClient, HttpParams } from '@angular/common/http';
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

  /* getRequests(page: number, pageSize: number): Observable<PagedResults<TourRequest>> {
    return this.http.get<PagedResults<TourRequest>>(environment.apiHost + 'tourist/tour-request');
  } */

  getRequests(page: number, pageSize: number): Observable<PagedResults<TourRequest>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    return this.http.get<PagedResults<TourRequest>>(
      environment.apiHost + 'tourist/tour-request',
      { params }
    );
  }

  createRequest(request: TourRequest): Observable<TourRequest> {
    return this.http.post<TourRequest>(environment.apiHost + 'tourist/tour-request', request);
  }
  
  getAllAuthors(): Observable<any[]> {
    return this.http.get<any[]>(environment.apiHost + 'tourist/tour-request/authors');
  }

  getRequest(id: number): Observable<TourRequest> {
    return this.http.get<TourRequest>(environment.apiHost + 'tourist/tour-request/' + id);
  }

  updateRequest(request: TourRequest): Observable<TourRequest> {
    return this.http.put<TourRequest>(environment.apiHost + 'tourist/tour-request/' + request.id, request);
  }
  
  deleteRequest(id: number): Observable<void> {
    return this.http.delete<void>(environment.apiHost + 'tourist/tour-request/' + id);
  }

  getAuthorRequests(page: number, pageSize: number): Observable<PagedResults<TourRequest>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    return this.http.get<PagedResults<TourRequest>>(
      environment.apiHost + 'author/tour-request',
      { params }
    );
  }

  acceptAuthorRequest(id: number): Observable<TourRequest> {
    return this.http.post<TourRequest>(
      environment.apiHost + `author/tour-request/${id}/accept`,
      {}
    );
  }

  declineAuthorRequest(id: number): Observable<TourRequest> {
    return this.http.post<TourRequest>(
      environment.apiHost + `author/tour-request/${id}/decline`,
      {}
    );
  }
}