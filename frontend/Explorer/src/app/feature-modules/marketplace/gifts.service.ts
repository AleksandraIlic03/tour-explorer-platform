import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';

export interface CreateGiftDtoFrontend {
  recipientId: number;
  tourId: number;
  message?: string;
}

export interface GiftDtoFrontend {
  id: number;
  donorId: number;
  recipientId: number;
  tourId: number;
  price: number;
  message?: string;
  status: string;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class GiftsService {
  private baseUrl = environment.apiHost + 'gifts';

  constructor(private http: HttpClient) {}

  createGift(dto: CreateGiftDtoFrontend): Observable<GiftDtoFrontend> {
    return this.http.post<GiftDtoFrontend>(this.baseUrl, dto);
  }

  getTouristFriends(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/tourist-friends`);
  }
}
