import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../env/environment';
import { ProfileMessage, CreateMessageDto, UpdateMessageDto } from '../models/profile-message.model';

@Injectable({
  providedIn: 'root'
})
export class ProfileMessageService {
  private baseUrl = environment.apiHost + 'profile/messages';

  constructor(private http: HttpClient) { }

  create(receiverId: number, dto: CreateMessageDto): Observable<ProfileMessage> {
    return this.http.post<ProfileMessage>(`${this.baseUrl}/${receiverId}`, dto);
  }

  update(messageId: number, dto: UpdateMessageDto): Observable<ProfileMessage> {
    return this.http.put<ProfileMessage>(`${this.baseUrl}/${messageId}`, dto);
  }

  delete(messageId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${messageId}`);
  }

  getMyMessages(receiverId: number): Observable<ProfileMessage[]> {
    return this.http.get<ProfileMessage[]>(`${this.baseUrl}/chat/${receiverId}`);
  }

  getById(messageId: number): Observable<ProfileMessage> {
    return this.http.get<ProfileMessage>(`${this.baseUrl}/${messageId}`);
  }
}
