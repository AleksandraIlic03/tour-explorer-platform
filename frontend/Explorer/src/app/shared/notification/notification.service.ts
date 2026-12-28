import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PagedResults } from '../model/paged-results.model';
import { Notification } from '../model/notification.model';
import { environment } from 'src/env/environment';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private baseUrl = environment.apiHost + 'notifications';

  constructor(private http: HttpClient) { }

  getMyNotifications(page: number = 1, pageSize: number = 10): Observable<PagedResults<Notification>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());
    return this.http.get<PagedResults<Notification>>(`${this.baseUrl}/my`, { params });
  }

  getMyUnreadNotifications(): Observable<Notification[]> {
    return this.http.get<Notification[]>(`${this.baseUrl}/my/unread`);
  }

  getMyUnreadCount(): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}/my/unread-count`);
  }

  markAsRead(id: number): Observable<Notification> {
    return this.http.put<Notification>(`${this.baseUrl}/${id}/mark-as-read`, {});
  }

  markAsUnread(id: number): Observable<Notification> {
    return this.http.put<Notification>(`${this.baseUrl}/${id}/mark-as-unread`, {});
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  
  create(notification: Partial<Notification>): Observable<Notification> {
    return this.http.post<Notification>(`${this.baseUrl}`, notification);
  }
}
