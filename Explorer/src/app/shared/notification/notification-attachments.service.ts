import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/env/environment';
import { Observable, of, map } from 'rxjs';


@Injectable({
  providedIn: 'root'
})
export class NotificationAttachmentsService {
  private baseUrl = environment.apiHost + 'notifications';

  constructor(private http: HttpClient) { }

  getResourceLink(tourId?: number, blogId?: number): string {
    if (!tourId && !blogId) return '#';
    return tourId ? `/public/tours/${tourId}` : `/blog/details/${blogId}`;
  }

  getResourceInfo(tourId?: number, blogId?: number): Observable<{ name: string; type: string } | null> {
    if (!tourId && !blogId) return of(null);

    if (tourId)
        return this.http
        .get<any>(`${environment.apiHost}public/tours/${tourId}`)
        .pipe(map(tour => ({ name: tour.name, type: 'Tour' })));

    return this.http
        .get<any>(`${environment.apiHost}blog/${blogId}`)
        .pipe(map(post => ({ name: post.title, type: 'Blog Post' })));
  }
}
