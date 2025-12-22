import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from 'src/env/environment';
import { PagedResults } from 'src/app/shared/model/paged-results.model';


@Injectable({ providedIn: 'root' })
export class ClubService {
  private readonly baseUrl = environment.apiHost + 'clubs';

  constructor(private http: HttpClient) { }

  getClubs(): Observable<any[]> {
    return this.http.get<any>(this.baseUrl).pipe(
      map((res: any) => {
        let clubs: any[] = [];
        if (Array.isArray(res)) {
          clubs = res;
        } else if (res && Array.isArray(res.results)) {
          clubs = res.results;
        }
        
        // Map imagePaths to images for frontend compatibility
        return clubs.map(club => ({
          ...club,
          images: club.imagePaths || club.images || []
        }));
      })
    );
  }

  getClubsPaged(): Observable<PagedResults<any>> {
    return this.http.get<PagedResults<any>>(this.baseUrl);
  }

  getClub(id: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${id}`).pipe(
      map((club: any) => ({
        ...club,
        images: club.imagePaths || club.images || []
      }))
    );
  }

  // Updated to use multipart/form-data with FormData
  createClub(formData: FormData): Observable<any> {
    return this.http.post<any>(this.baseUrl, formData);
  }

  // Updated to use multipart/form-data with FormData
  updateClub(id: number, formData: FormData): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/${id}`, formData);
  }
 
  deleteClub(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  removeImage(clubId: number, imagePath: string): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/${clubId}/images`, {
      body: JSON.stringify(imagePath),
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  // Construct full image URL from relative path
  getFullImageUrl(relativeUrl: string): string {
    if (!relativeUrl) return '';
    
    // If already a full URL, return as-is
    if (relativeUrl.startsWith('http://') || relativeUrl.startsWith('https://')) {
      return relativeUrl;
    }

    // Construct full URL
    const baseUrl = environment.apiHost.replace('/api/', '/');
    const cleanPath = relativeUrl.startsWith('/') ? relativeUrl.substring(1) : relativeUrl;
    return baseUrl + cleanPath;
  }
}

export default ClubService;
