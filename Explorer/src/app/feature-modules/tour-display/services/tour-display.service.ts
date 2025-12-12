import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { KeyPointDisplay, TourDisplay } from '../models/tour-display.model';
import { environment } from 'src/env/environment';
import { ReviewEdit } from '../models/review.model';

@Injectable({
    providedIn: 'root'
})
export class TourDisplayService {
    private apiUrl = environment.apiHost + 'public/tours';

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

    addReview(review: ReviewEdit): Observable<any> {
        return this.http.post(`${this.apiUrl}/${review.tourId}/reviews`, review);
    }

    updateReview(reviewId: number, review: ReviewEdit): Observable<any> {
        return this.http.put(`${this.apiUrl}/reviews/${reviewId}`, review);
    }

}
