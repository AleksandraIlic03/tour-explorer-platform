import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ProfileDto } from './profile.dto';
import { environment } from '../../../../env/environment';
import { PagedResults } from 'src/app/shared/model/paged-results.model';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {

  private baseUrl = environment.apiHost + 'Profile';

  constructor(private http: HttpClient) { }

  getProfile(userId: number): Observable<ProfileDto> {
    return this.http.get<ProfileDto>(`${this.baseUrl}/${userId}`).pipe(
      map((profile: any) => ({
        ...profile,
        profileImageBase64: profile.profileImagePath || profile.profileImageBase64
      }))
    );
  }

  updateProfile(userId: number, formData: FormData): Observable<ProfileDto> {
    return this.http.put<ProfileDto>(`${this.baseUrl}/${userId}`, formData);
  }

  getFullImageUrl(relativeUrl: string): string {
    if (!relativeUrl) return '';
    
    if (relativeUrl.startsWith('http://') || relativeUrl.startsWith('https://')) {
      return relativeUrl;
    }
    
    if (relativeUrl.startsWith('data:')) {
      return relativeUrl;
    }

    const parts = relativeUrl.split('/');
    // Support both "profile/4/file.jpg" and "profiles/4/file.jpg"
    if (parts.length >= 3 && (parts[0] === 'profile' || parts[0] === 'profiles')) {
      const userId = parts[1];
      const fileName = parts.slice(2).join('/'); 
      return `${this.baseUrl}/${userId}/images/${fileName}`;
    }

    const baseUrl = environment.apiHost.replace('/api/', '/');
    const cleanPath = relativeUrl.startsWith('/') ? relativeUrl.substring(1) : relativeUrl;
    return baseUrl + cleanPath;
  }

  getPublicProfile(userId: number): Observable<ProfileDto> {
    return this.http.get<ProfileDto>(`${this.baseUrl}/public/profile/${userId}`);
  }

  getAllProfiles(page: number = 1, pageSize: number = 10): Observable<PagedResults<ProfileDto>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    return this.http.get<PagedResults<ProfileDto>>(
      `${this.baseUrl}/all-profiles`,
      { params }
    );
  }

  getFollowingProfiles(page: number = 1, pageSize: number = 10): Observable<PagedResults<ProfileDto>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    return this.http.get<PagedResults<ProfileDto>>(
      `${this.baseUrl}/following`,
      { params }
    );
  }
}
