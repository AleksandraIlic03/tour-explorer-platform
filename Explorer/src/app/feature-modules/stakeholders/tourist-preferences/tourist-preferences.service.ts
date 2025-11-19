import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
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

  getPreferences(): Observable<TouristPreferences> {
    return this.http.get<TouristPreferences>(this.apiUrl);
  }
}
