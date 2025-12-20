import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ProfileDto } from '../models/dtos/profile.dto';
import { environment } from '../../../../env/environment';
@Injectable({
  providedIn: 'root'
})
export class ProfileService {

  private baseUrl = environment.apiHost + 'Profile';

  constructor(private http: HttpClient) { }

  getProfile(userId: number): Observable<ProfileDto> {
    return this.http.get<ProfileDto>(`${this.baseUrl}/${userId}`);
  }

  updateProfile(profile: ProfileDto): Observable<ProfileDto> {
    return this.http.put<ProfileDto>(`${this.baseUrl}/${profile.id}`, profile);
  }
}
