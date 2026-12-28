import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../env/environment';
import { Follower, Following } from '../models/follower.model';

@Injectable({ providedIn: 'root' })
export class ProfileFollowingService {
  private baseUrl = environment.apiHost + 'profile/social';

  constructor(private http: HttpClient) { }

  isFollowing(profileId: number, targetProfileId: number): Observable<any> {
    return this.http.get<boolean>(`${this.baseUrl}/${profileId}/follows/${targetProfileId}`);
  }

  follow(profileId: number, targetProfileId: number): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/${profileId}/follow/${targetProfileId}`, {});
  }

  unfollow(profileId: number, targetProfileId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${profileId}/unfollow/${targetProfileId}`);
  }

  getFollowers(profileId: number) {
    return this.http.get<Follower[]>(`${this.baseUrl}/${profileId}/followers`);
  }

  getFollowing(profileId: number) {
    return this.http.get<Following[]>(`${this.baseUrl}/${profileId}/following`);
  }
}
