import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from 'src/env/environment';

export interface TouristPreferences {
  userId: number;
  preferredDifficulty: 'Easy' | 'Medium' | 'Hard';
  transportationRatings: { [key: string]: number };
  preferredTags: string[];
}

@Injectable({ providedIn: 'root' })
export class TouristPreferencesService {
  private apiUrl = environment.apiHost + 'tourist/preferences';

  constructor(private http: HttpClient) {}

  getPreferences(): Observable<TouristPreferences | null> {
    return this.http.get<TouristPreferences>(this.apiUrl).pipe(
      catchError((error) => {
        if (error.status === 404) {
          return of(null); // Vrati null ako preferenca ne postoji
        }
        throw error; // Proslijedi drugu grešku dalje
      })
    );
  }

  createPreferences(preferences: any): Observable<TouristPreferences> {
    return this.http.post<TouristPreferences>(this.apiUrl, preferences);
  }

  updatePreferences(preferences: any): Observable<TouristPreferences> {
    return this.http.put<TouristPreferences>(this.apiUrl, preferences);
  }

  deletePreferences(): Observable<void> {
    return this.http.delete<void>(this.apiUrl);
  }
}
