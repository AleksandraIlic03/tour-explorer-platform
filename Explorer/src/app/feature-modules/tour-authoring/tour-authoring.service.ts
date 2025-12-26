import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Tour } from './model/tour.model';
import { CreateKeyPointDto, ReorderKeyPointsDto } from './model/key-point.model';
import { environment } from 'src/env/environment';
import { Observable } from 'rxjs';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { Equipment } from 'src/app/feature-modules/administration/model/equipment.model';
import { ToursByPrice } from './model/author-analytics.model';
import { TourReviewStatistics } from './model/author-analytics.model';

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
    return this.http.post<Tour>(environment.apiHost + `tours/${tourId}/keypoints`, keyPoint);
  }

  updateKeyPoint(tourId: number, keyPointId: number, keyPoint: CreateKeyPointDto): Observable<Tour> {
    return this.http.put<Tour>(environment.apiHost + `tours/${tourId}/keypoints/${keyPointId}`, keyPoint);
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
    return this.http.post<Tour>(environment.apiHost + `tours/${tourId}/publish`,{});
  }

  archiveTour(tourId: number): Observable<Tour> {
    return this.http.post<Tour>(environment.apiHost + `tours/${tourId}/archive`,{});
  }

  reactivateTour(tourId: number): Observable<Tour> {
    return this.http.post<Tour>(environment.apiHost + `tours/${tourId}/reactivate`,{});
  }

    // Equipment operations

  getAllEquipment(): Observable<PagedResults<Equipment>> {
    return this.http.get<PagedResults<Equipment>>(environment.apiHost + 'administration/equipment?page=0&pageSize=0');
  }

  addEquipmentToTour(tourId: number, equipmentId: number): Observable<Tour> {
    return this.http.post<Tour>(environment.apiHost + `tours/${tourId}/equipment/${equipmentId}`,{});
  }

  removeEquipmentFromTour(tourId: number, equipmentId: number): Observable<Tour> {
    return this.http.delete<Tour>(environment.apiHost + `tours/${tourId}/equipment/${equipmentId}`);
  }

  getToursCountByPrice(userId: number): Observable<ToursByPrice[]> {
    return this.http.get<ToursByPrice[]>(environment.apiHost + `tours/analytics/by-price?userId=${userId}`);
  }

  getReviewStatistics(authorId: number, period: string): Observable<TourReviewStatistics> {
  return this.http.get<TourReviewStatistics>(environment.apiHost + `tours/analytics/reviews?userId=${authorId}&period=${period}`);
  }
}
