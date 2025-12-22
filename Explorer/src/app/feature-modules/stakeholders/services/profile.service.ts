import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ProfileDto } from '../dtos/profile.dto';
import { environment } from '../../../../env/environment';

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
        // Map profileImagePath to profileImageBase64 for compatibility
        profileImageBase64: profile.profileImagePath || profile.profileImageBase64
      }))
    );
  }

  // Updated to use FormData for multipart/form-data upload
  updateProfile(userId: number, formData: FormData): Observable<ProfileDto> {
    return this.http.put<ProfileDto>(`${this.baseUrl}/${userId}`, formData);
  }

  // Construct full image URL from relative path
  getFullImageUrl(relativeUrl: string): string {
    if (!relativeUrl) return '';
    
    // If already a full URL, return as-is
    if (relativeUrl.startsWith('http://') || relativeUrl.startsWith('https://')) {
      return relativeUrl;
    }
    
    // If it's base64 data (for backward compatibility), return as-is
    if (relativeUrl.startsWith('data:')) {
      return relativeUrl;
    }

    // Otherwise, it's a relative path - construct full URL
    const baseUrl = environment.apiHost.replace('/api/', '/');
    const cleanPath = relativeUrl.startsWith('/') ? relativeUrl.substring(1) : relativeUrl;
    return baseUrl + cleanPath;
  }
}
