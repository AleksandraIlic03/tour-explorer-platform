import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { Rating } from './model/rating.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class RatingsService {
  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) { }

  private getBaseUrl(): string {
    const role = this.authService.user$.value.role;
    if (role === 'author') {
      return environment.apiHost + 'author/app-ratings';
    } else if (role === 'tourist') {
      return environment.apiHost + 'tourist/app-ratings';
    } else if (role === 'administrator') {
      return environment.apiHost + 'admin/app-ratings';
    }
    return environment.apiHost + 'app-ratings';
  }

  getAll(): Observable<Rating[]> {
    const role = this.authService.user$.value.role;
    console.log('getAll pozvan za ulogu:', role);
    if (role === 'administrator') {
      return this.http.get<any[]>(environment.apiHost + 'admin/app-ratings').pipe(
        map(ratings => {
          console.log('Backend odgovor (admin):', ratings);
          const mapped = ratings.map(r => this.mapToRating(r));
          console.log('Mapirane ocene (admin):', mapped);
          return mapped;
        })
      );
    }
    // Za autore i turiste - vratimo njihove ocene
    return this.http.get<any[]>(this.getBaseUrl() + '/my').pipe(
      map(ratings => {
        console.log('Backend odgovor (/my):', ratings);
        const mapped = ratings.map(r => this.mapToRating(r));
        console.log('Mapirane ocene (/my):', mapped);
        return mapped;
      })
    );
  }

  getById(id: number): Observable<Rating> {
    return this.http.get<any>(this.getBaseUrl() + '/' + id).pipe(
      map(r => this.mapToRating(r))
    );
  }

  create(rating: { score: number; comment?: string }): Observable<Rating> {
    const payload = {
      rating: rating.score,
      comment: rating.comment || ''
    };
    return this.http.post<any>(this.getBaseUrl(), payload).pipe(
      map(r => this.mapToRating(r))
    );
  }

  update(id: number, rating: { score: number; comment?: string }): Observable<Rating> {
    const payload = {
      rating: rating.score,
      comment: rating.comment || ''
    };
    return this.http.put<any>(this.getBaseUrl() + '/' + id, payload).pipe(
      map(r => this.mapToRating(r))
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(this.getBaseUrl() + '/' + id);
  }

  private mapToRating(dto: any): Rating {
    return {
      id: dto.id,
      userId: dto.userId,
      username: dto.username,
      score: dto.rating,
      comment: dto.comment,
      createdAt: dto.createdAt
    };
  }
}
