import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from 'src/env/environment';
import { ClubMessageModel, CreateClubMessageDto, UpdateClubMessageDto } from '../models/club-message.model';

@Injectable({ providedIn: 'root' })
export class ClubMessageService {
  private readonly baseUrl = environment.apiHost + 'clubs';

  constructor(private http: HttpClient) { }

  getByClubId(clubId: number): Observable<ClubMessageModel[]> {
    return this.http.get<any[]>(`${this.baseUrl}/${clubId}/messages`).pipe(
      map(messages => messages.map(msg => ClubMessageModel.fromApi(msg)))
    );
  }

  getById(clubId: number, messageId: number): Observable<ClubMessageModel> {
    return this.http.get<any>(`${this.baseUrl}/${clubId}/messages/${messageId}`).pipe(
      map(msg => ClubMessageModel.fromApi(msg))
    );
  }

  create(clubId: number, dto: CreateClubMessageDto): Observable<ClubMessageModel> {
    return this.http.post<any>(`${this.baseUrl}/${clubId}/messages`, dto).pipe(
      map(msg => ClubMessageModel.fromApi(msg))
    );
  }

  update(clubId: number, messageId: number, dto: UpdateClubMessageDto): Observable<ClubMessageModel> {
    return this.http.put<any>(`${this.baseUrl}/${clubId}/messages/${messageId}`, dto).pipe(
      map(msg => ClubMessageModel.fromApi(msg))
    );
  }

  delete(clubId: number, messageId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${clubId}/messages/${messageId}`);
  }

  deleteAsOwner(clubId: number, messageId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${clubId}/owner/messages/${messageId}`);
  }
}
