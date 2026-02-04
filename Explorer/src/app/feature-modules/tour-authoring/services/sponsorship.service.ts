import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';

export interface TourSponsorship {
  id: number;
  tourId: number;
  authorId: number;
  startDate: string;
  endDate: string;
  durationDays: number;
  price: number;
  isActive: boolean;
}

export interface SponsorshipOption {
  durationDays: number;
  price: number;
}

@Injectable({
  providedIn: 'root'
})
export class SponsorshipService {
  private baseUrl = environment.apiHost + 'tours';

  constructor(private http: HttpClient) {}

  getSponsorshipStatus(tourId: number): Observable<TourSponsorship | null> {
    return this.http.get<TourSponsorship | null>(`${this.baseUrl}/${tourId}/sponsor`);
  }

  purchaseSponsorship(tourId: number, durationDays: number): Observable<TourSponsorship> {
    return this.http.post<TourSponsorship>(`${this.baseUrl}/${tourId}/sponsor`, { durationDays });
  }

  getSponsorshipHistory(): Observable<TourSponsorship[]> {
    return this.http.get<TourSponsorship[]>(`${this.baseUrl}/sponsorship-history`);
  }
}
