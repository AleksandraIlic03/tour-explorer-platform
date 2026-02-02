import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Tour } from '../models/tour.model';
import { CreateKeyPointDto, ReorderKeyPointsDto } from '../models/key-point.model';
import { environment } from 'src/env/environment';
import { Observable } from 'rxjs';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { Equipment } from 'src/app/feature-modules/administration/models/equipment.model';
import { ToursByPrice } from 'src/app/feature-modules/tour-authoring/models/author-analytics.model';
import { TourReviewStatistics } from 'src/app/feature-modules/tour-authoring/models/author-analytics.model';
import { TourReviewStatsItem } from '../models/author-analytics.model';
import { TourCreationQuota } from '../models/tour-creation-quota.model';

@Injectable({
  providedIn: 'root'
})
export class TourAuthoringService {

  constructor(private http: HttpClient) { }

  getToursByAuthor(authorId: number): Observable<PagedResults<Tour>> {
    return this.http.get<PagedResults<Tour>>(environment.apiHost + `tours?authorId=${authorId}`);
  }

  getTour(id: number): Observable<Tour> {
    return this.http.get<Tour>(environment.apiHost + 'tours/' + id);
  }

  getMultipleTours(ids: number[]): Observable<Tour[]> {
    const params = ids.map(id => `ids=${id}`).join('&');
    return this.http.get<Tour[]>(`${environment.apiHost}public/tours/batch?${params}`);
  }

  getTourTags(): Observable<string[]> {
    return this.http.get<string[]>(environment.apiHost + 'tours/tags');
  }

  deleteTour(id: number): Observable<Tour> {
    return this.http.delete<Tour>(environment.apiHost + 'tours/' + id);
  }

  addTour(tour: Tour): Observable<Tour> {
    return this.http.post<Tour>(environment.apiHost + 'tours/', tour);
  }

  updateTour(tour: Tour): Observable<Tour> {
    return this.http.put<Tour>(environment.apiHost + 'tours/' + tour.id, tour);
  }

  // Key Point operations
  addKeyPoint(tourId: number, keyPoint: CreateKeyPointDto): Observable<Tour> {
    const formData = new FormData();
    formData.append('name', keyPoint.name);
    formData.append('description', keyPoint.description);
    formData.append('location.latitude', keyPoint.location.latitude.toString());
    formData.append('location.longitude', keyPoint.location.longitude.toString());
    
    if (keyPoint.secret) {
      formData.append('secret', keyPoint.secret);
    }
    
    if (keyPoint.tourLength !== null && keyPoint.tourLength !== undefined) {
      formData.append('tourLength', keyPoint.tourLength.toString());
    }
    
    if (keyPoint.image) {
      formData.append('ImagePath', keyPoint.image as any, 'keypoint-image.jpg');
    }
    
    return this.http.post<Tour>(environment.apiHost + `tours/${tourId}/keypoints`, formData);
  }

  updateKeyPoint(tourId: number, keyPointId: number, keyPoint: CreateKeyPointDto): Observable<Tour> {
    const formData = new FormData();
    formData.append('name', keyPoint.name);
    formData.append('description', keyPoint.description);
    formData.append('location.latitude', keyPoint.location.latitude.toString());
    formData.append('location.longitude', keyPoint.location.longitude.toString());
    
    if (keyPoint.secret) {
      formData.append('secret', keyPoint.secret);
    }
    
    if (keyPoint.tourLength !== null && keyPoint.tourLength !== undefined) {
      formData.append('tourLength', keyPoint.tourLength.toString());
    }
    
    if (keyPoint.image) {
      formData.append('ImagePath', keyPoint.image as any, 'keypoint-image.jpg');
    }
    
    return this.http.put<Tour>(environment.apiHost + `tours/${tourId}/keypoints/${keyPointId}`, formData);
  }

  removeKeyPoint(tourId: number, keyPointId: number, tourLength?: number | null): Observable<Tour> {
    const params = tourLength !== null && tourLength !== undefined ? `?tourLength=${tourLength}` : '';
    return this.http.delete<Tour>(environment.apiHost + `tours/${tourId}/keypoints/${keyPointId}${params}`);
  }

  reorderKeyPoints(tourId: number, reorderDto: ReorderKeyPointsDto): Observable<Tour> {
    return this.http.put<Tour>(environment.apiHost + `tours/${tourId}/keypoints/reorder`, reorderDto);
  }

  // tour-authoring.service.ts

  publishTour(tourId: number): Observable<Tour> {
    return this.http.post<Tour>(environment.apiHost + `tours/${tourId}/publish`, {});
  }

  archiveTour(tourId: number): Observable<Tour> {
    return this.http.post<Tour>(environment.apiHost + `tours/${tourId}/archive`, {});
  }

  reactivateTour(tourId: number): Observable<Tour> {
    return this.http.post<Tour>(environment.apiHost + `tours/${tourId}/reactivate`, {});
  }

  // Equipment operations

  getAllEquipment(): Observable<PagedResults<Equipment>> {
    return this.http.get<PagedResults<Equipment>>(environment.apiHost + 'administration/equipment?page=0&pageSize=0');
  }

  addEquipmentToTour(tourId: number, equipmentId: number): Observable<Tour> {
    return this.http.post<Tour>(environment.apiHost + `tours/${tourId}/equipment/${equipmentId}`, {});
  }

  removeEquipmentFromTour(tourId: number, equipmentId: number): Observable<Tour> {
    return this.http.delete<Tour>(environment.apiHost + `tours/${tourId}/equipment/${equipmentId}`);
  }

  uploadThumbnail(tourId: number, file: File): Observable<Tour> {
    const formData = new FormData();
    formData.append('thumbnail', file);

    return this.http.post<Tour>(
      environment.apiHost + `tours/${tourId}/thumbnail`,
      formData
    );
  }

  getThumbnailUrl(tourId: number, thumbnailPath: string): string {
    if (!thumbnailPath) return '';

    const fileName = thumbnailPath.split('/').pop(); 
    return environment.apiHost + `tours/${tourId}/thumbnail/${fileName}`;
  }


  getKeyPointImageUrl(tourId: number, imagePath: string): string {
    if (!imagePath) return '';
    
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    
    if (imagePath.startsWith('data:')) {
      return imagePath;
    }

    // Backend endpoint: /api/tours/{tourId}/keypoints/images/{fileName}
    // imagePath format: "keypoints/{tourId}/{fileName}"
    const parts = imagePath.split('/');
    if (parts.length >= 3 && parts[0] === 'keypoints') {
      const fileName = parts.slice(2).join('/');
      return `${environment.apiHost}tours/${tourId}/keypoints/images/${fileName}`;
    }

    return imagePath;
  }

  getToursCountByPrice(userId: number): Observable<ToursByPrice[]> {
    return this.http.get<ToursByPrice[]>(environment.apiHost + `tours/analytics/by-price?userId=${userId}`);
  }

  getReviewStatistics(authorId: number, period: string): Observable<TourReviewStatistics> {
    return this.http.get<TourReviewStatistics>(environment.apiHost + `tours/analytics/reviews?userId=${authorId}&period=${period}`);
  }

  getAuthorReviews(authorId: number, period: string = 'all'): Observable<TourReviewStatsItem[]> {
    return this.http.get<TourReviewStatsItem[]>(
      environment.apiHost + `tours/analytics/reviews-list?userId=${authorId}&period=${period}`
    );
  }

  getCreationQuota(): Observable<TourCreationQuota> {
    return this.http.get<TourCreationQuota>(environment.apiHost + 'tours/creation-quota');
  }
}
