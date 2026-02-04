import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from 'src/env/environment';

@Injectable({
  providedIn: 'root'
})
export class PremiumService {

  private readonly baseUrl = environment.apiHost + 'premium';

  constructor(private http: HttpClient) {}

  getStatus(): Observable<boolean> {
    return this.http.get<boolean>(`${this.baseUrl}/status`);
  }

  batchGetStatus(userIds: number[]): Observable<Map<number, boolean>> {
    return this.http.post<{ [key: string]: boolean }>(`${this.baseUrl}/status/batch`, userIds)
      .pipe(
        map(response => {
          const statusMap = new Map<number, boolean>();
          Object.entries(response).forEach(([userId, isPremium]) => {
            statusMap.set(Number(userId), isPremium);
          });
          return statusMap;
        })
      );
  }

  purchase(): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/purchase`, null);
  }

  extend(): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/extend`, null);
  }

  cancel(): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/cancel`, null);
  }
}
