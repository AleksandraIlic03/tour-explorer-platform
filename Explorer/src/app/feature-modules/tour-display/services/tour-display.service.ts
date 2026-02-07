import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { KeyPointDisplay, TourDisplay, TourReview } from '../models/tour-display.model';
import { environment } from 'src/env/environment';
import { ReviewEdit } from '../models/review.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { Tour } from '../../tour-authoring/models/tour.model';

export interface TourPurchaseToken {
  tourId: number;
  touristId: number;
  token: string;
}

export interface RequiredEquipment {
  id: number;
  name: string;
  isRequired: boolean;
  note?: string;
}


@Injectable({
  providedIn: 'root'
})
export class TourDisplayService {
  private apiUrl = environment.apiHost + 'public/tours';
  private apiUrl1 = environment.apiHost + 'tours';
  private tokenUrl = environment.apiHost + 'tour-purchase-token';

  constructor(private http: HttpClient, private authService: AuthService) { }

  getAllTours(page = 1, pageSize = 20): Observable<{ results: TourDisplay[], totalCount: number }> {
    return this.http.get<{ results: TourDisplay[], totalCount: number }>(
      `${this.apiUrl}?page=${page}&pageSize=${pageSize}`
    );
  }

  getPurchasedTours(touristId: number): Observable<Tour[]> {
    return this.http.get<Tour[]>(`${environment.apiHost}tourist/tours/${touristId}/purchased`);
  }

  getThumbnailUrl(tourId: number, thumbnailPath: string): string {
    if (!thumbnailPath) return '';

    const fileName = thumbnailPath.split('/').pop();
    return `${environment.apiHost}tours/${tourId}/thumbnail/${fileName}`;
  }

  getKeyPointImageUrl(keyPointId: number, imagePath: string): string {
    if (!imagePath) return '';

    const fileName = imagePath.split('/').pop();
    return `${environment.apiHost}tours/${keyPointId}/keypoints/images/${fileName}`;
  }

  getTourById(id: number): Observable<TourDisplay> {
    return this.http.get<TourDisplay>(`${this.apiUrl}/${id}`);
  }

  getKeyPoint(tourId: number, keyPointId: number): Observable<KeyPointDisplay> {
    return this.http.get<KeyPointDisplay>(
      `${this.apiUrl}/${tourId}/keypoints/${keyPointId}`
    );
  }

  getTourReviews(tourId: number, page = 0, pageSize = 20): Observable<{ results: TourReview[], totalCount: number }> {
    const reviewsUrl = environment.apiHost + `tours/${tourId}/reviews?page=${page}&pageSize=${pageSize}`;
    return this.http.get<{ results: TourReview[], totalCount: number }>(reviewsUrl);
  }

  getTourAverageRating(tourId: number): Observable<{ averageRating: number }> {
    const ratingUrl = environment.apiHost + `tours/${tourId}/average-rating`;
    return this.http.get<{ averageRating: number }>(ratingUrl);
  }

  addReview(review: ReviewEdit): Observable<any> {
    return this.http.post(
      `${this.apiUrl1}/${review.tourID}/reviews`,
      review,
      { params: { userId: review.touristID.toString(), username: review.touristUsername } }
    );
  }

  updateReview(reviewId: number, review: ReviewEdit): Observable<any> {
    return this.http.put(
      `${this.apiUrl1}/${review.tourID}/reviews/${reviewId}`,
      review,
      { params: { userId: review.touristID.toString() } }
    );
  }

  canReview(tourId: number, userId: number): Observable<number> {
    return this.http.get<number>(
      `${environment.apiHost}tours/${tourId}/reviews/can-review`,
      { params: { userId } });
  }

  isTourPurchased(tourId: number, touristId: number): Observable<TourPurchaseToken | null> {
    return this.http.get<TourPurchaseToken | null>(`${this.tokenUrl}/${touristId}`, { params: { tourId } });
  }

  markManualAsSeen(pageKey: string): Observable<any> {
    return this.http.post(`${environment.apiHost}tour-manuals/${pageKey}/seen`, {});
  }

  getManualStatus(pageKey: string): Observable<{ seen: boolean }> {
    return this.http.get<{ seen: boolean }>(`${environment.apiHost}tour-manuals/${pageKey}`);
  }

  getRequiredEquipment(tourId: number): Observable<RequiredEquipment[]> {
    return this.http.get<RequiredEquipment[]>(`${environment.apiHost}tourist/touristEquipment/tour/${tourId}/required-equipment`);
  }

  spinPremiumWheel(): Observable<TourDisplay> {
    return this.http.post<TourDisplay>(`${this.apiUrl}/premium-wheel`, {});
  }

    checkPremiumWheelAvailability(): Observable<{ canSpin: boolean }> {
      return this.http.get<{ canSpin: boolean }>(`${this.apiUrl}/premium-wheel/availability`);
    }

}
