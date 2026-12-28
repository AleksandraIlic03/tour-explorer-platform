import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { Streak } from '../models/streak.model';

@Injectable({
  providedIn: 'root'
})
export class StreakService {

  constructor(private http: HttpClient) {}

  recordStreak(): Observable<Streak> {
    return this.http.post<Streak>(environment.apiHost + 'streak', {});
  }


  getMyStreak(): Observable<Streak> {
    return this.http.get<Streak>(environment.apiHost + 'streak');
  }
}
