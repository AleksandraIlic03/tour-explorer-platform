import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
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
