import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from 'src/env/environment';
import { Badge, BadgeRole, BadgeRank } from '../models/badge.model';
import { UserBadge } from '../models/user-badge.model';

@Injectable({
  providedIn: 'root'
})
export class BadgeService {
  private baseUrl = environment.apiHost + 'user-badges';
  private badgeBaseUrl = environment.apiHost + 'badges';

  constructor(private http: HttpClient) { }

  getUserBestBadges(userId: number): Observable<UserBadge[]> {
    return this.http.get<UserBadge[]>(`${this.baseUrl}/user/${userId}/best`);
  }

  getAll(): Observable<Badge[]> {
    return this.http.get<Badge[]>(this.badgeBaseUrl);
  }

  getAvailableForTourist(): Observable<Badge[]> {
    return this.http.get<Badge[]>(`${this.badgeBaseUrl}/available/tourist`);
  }

  getAvailableForAuthor(): Observable<Badge[]> {
    return this.http.get<Badge[]>(`${this.badgeBaseUrl}/available/author`);
  }

  getByRole(role: BadgeRole): Observable<Badge[]> {
    return this.http.get<Badge[]>(`${this.badgeBaseUrl}/filter/role/${role}`);
  }

  getByRank(rank: BadgeRank): Observable<Badge[]> {
    return this.http.get<Badge[]>(`${this.badgeBaseUrl}/filter/rank/${rank}`);
  }

  getByName(name: string): Observable<Badge[]> {
    return this.http.get<Badge[]>(`${this.badgeBaseUrl}/filter/name/${name}`);
  }

  getOwned(): Observable<Badge[]> {
    return this.http.get<UserBadge[]>(`${this.badgeBaseUrl}/filter/owned`).pipe(
      map(userBadges => userBadges
        .filter(ub => ub.badge)
        .map(ub => ub.badge!))
    );
  }

  getNotOwned(): Observable<Badge[]> {
    return this.http.get<Badge[]>(`${this.badgeBaseUrl}/filter/not-owned`);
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
