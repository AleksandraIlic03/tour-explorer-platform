import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from 'src/env/environment';
import { PagedResults } from 'src/app/shared/model/paged-results.model';


@Injectable({ providedIn: 'root' })
export class ClubService {
  // Backend endpoint appeared to be just '/clubs' (404 was returned for '/stakeholders/clubs')
  // Use the root 'clubs' path. If your API uses a different route, change this value accordingly.
  private readonly baseUrl = environment.apiHost + 'clubs';

  constructor(private http: HttpClient) { }

  // Return all clubs. Publicly viewable by all tourists.
  // Map both plain-array responses and paged responses { results: [...], totalCount }
  getClubs(): Observable<any[]> {
    return this.http.get<any>(this.baseUrl).pipe(
      map((res: any) => {
        if (Array.isArray(res)) return res;
        if (res && Array.isArray(res.results)) return res.results;
        return [];
      })
    );
  }

  getClubsPaged(): Observable<PagedResults<any>> {
    return this.http.get<PagedResults<any>>(this.baseUrl);
  }

  getClub(id: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${id}`);
  }

  createClub(payload: { name: string; description?: string | null; images: string[] }): Observable<any> {
    return this.http.post<any>(this.baseUrl, payload);
  }

  updateClub(id: number, payload: { name: string; description?: string | null; images: string[] }): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/${id}`, payload);
  }
 
  deleteClub(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}

export default ClubService;
