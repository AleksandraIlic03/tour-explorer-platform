import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { Badge } from '../models/badge.model';
import { UserBadge } from '../models/user-badge.model';

@Injectable({
  providedIn: 'root'
})
export class BadgeService {
  private baseUrl = environment.apiHost + 'user-badges';

  constructor(private http: HttpClient) { }

  getUserBestBadges(userId: number): Observable<UserBadge[]> {
    return this.http.get<UserBadge[]>(`${this.baseUrl}/user/${userId}/best`);
  }

  getFullImageUrl(imagePath: string): string {
    if (!imagePath) return '';
    
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    
    const baseUrl = environment.apiHost.replace('/api/', '/');
    const cleanPath = imagePath.startsWith('/') ? imagePath.substring(1) : imagePath;
    return baseUrl + cleanPath;
  }
}
