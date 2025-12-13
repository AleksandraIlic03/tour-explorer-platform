import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { KeyPointDisplay, TourDisplay } from '../models/tour-display.model';
import { environment } from 'src/env/environment';

export interface TourPurchaseToken {
  tourId: number;
  touristId: number;
  token: string; 
}

@Injectable({
    providedIn: 'root'
})
export class TourDisplayService {
    private apiUrl = environment.apiHost + 'public/tours';
    private tokenUrl = environment.apiHost + 'tour-purchase-token';

    constructor(private http: HttpClient) { }

    getAllTours(page = 1, pageSize = 20): Observable<{ results: TourDisplay[], totalCount: number }> {
        return this.http.get<{ results: TourDisplay[], totalCount: number }>(
            `${this.apiUrl}?page=${page}&pageSize=${pageSize}`
        );
    }

    getTourById(id: number): Observable<TourDisplay> {
        return this.http.get<TourDisplay>(`${this.apiUrl}/${id}`);
    }

    getKeyPoint(tourId: number, keyPointId: number): Observable<KeyPointDisplay> {
    return this.http.get<KeyPointDisplay>(
        `${this.apiUrl}/${tourId}/keypoints/${keyPointId}`
    );
    }

    isTourPurchased(tourId: number, touristId: number): Observable<TourPurchaseToken> {
      return this.http.get<TourPurchaseToken>(`${this.tokenUrl}/${touristId}`, { params: { tourId } });
    }
}
