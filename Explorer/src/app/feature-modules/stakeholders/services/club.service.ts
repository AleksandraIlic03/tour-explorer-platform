import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from 'src/env/environment';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { ClubInvite, AvailableTourist } from '../models/club-invite.model';


@Injectable({ providedIn: 'root' })
export class ClubService {
  private readonly baseUrl = environment.apiHost + 'clubs';
  private readonly membershipUrl = environment.apiHost + 'clubsMembership';
  private readonly joinRequestUrl = environment.apiHost + 'tourist/club-requests';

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

  getFullImageUrl(relativeUrl: string): string {
    if (!relativeUrl) return '';
    
    if (relativeUrl.startsWith('http://') || relativeUrl.startsWith('https://')) {
      return relativeUrl;
    }
    
    if (relativeUrl.startsWith('data:')) {
      return relativeUrl;
    }

    const parts = relativeUrl.split('/');
    if (parts.length >= 3 && parts[0] === 'club') {
      const clubId = parts[1];
      const fileName = parts.slice(2).join('/'); 
      return `${this.baseUrl}/${clubId}/images/${fileName}`;
    }

    const baseUrl = environment.apiHost.replace('/api/', '/');
    const cleanPath = relativeUrl.startsWith('/') ? relativeUrl.substring(1) : relativeUrl;
    return baseUrl + cleanPath;
  }

  // Club membership methods
  getAvailableTourists(clubId: number): Observable<AvailableTourist[]> {
    return this.http.get<AvailableTourist[]>(`${this.membershipUrl}/${clubId}/invite/available-tourists`);
  }

  inviteTourist(clubId: number, touristId: number): Observable<void> {
    return this.http.post<void>(`${this.membershipUrl}/${clubId}/invite/${touristId}`, {});
  }

  getInvitesForClub(clubId: number): Observable<ClubInvite[]> {
    return this.http.get<ClubInvite[]>(`${this.membershipUrl}/${clubId}/invites`);
  }

  getClubMembers(clubId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/${clubId}/members`);
  }

  removeMember(clubId: number, memberId: number): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/${clubId}/removeMember/${memberId}`, {});
  }

  getMyInvite(clubId: number): Observable<ClubInvite | null> {
    return this.http.get<ClubInvite | null>(`${this.membershipUrl}/${clubId}/my-invite`);
  }

  acceptInvite(inviteId: number): Observable<void> {
    return this.http.post<void>(`${this.membershipUrl}/invites/${inviteId}/accept`, {});
  }

  rejectInvite(inviteId: number): Observable<void> {
    return this.http.post<void>(`${this.membershipUrl}/invites/${inviteId}/reject`, {});
  }

  // Tourist join request methods
  requestToJoin(clubId: number): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.joinRequestUrl}/${clubId}`, {});
  }

  cancelJoinRequest(clubId: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.joinRequestUrl}/${clubId}`);
  }

  getMembershipStatus(clubId: number): Observable<{ Status: string }> {
    return this.http.get<{ Status: string }>(`${this.joinRequestUrl}/${clubId}/status`);
  }

  // Close a club (owner action)
  closeClub(clubId: number): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/${clubId}/close`, {});
  }

  // Open a club (owner action) - backend must expose this endpoint
  // NOTE: opening a club is not supported by frontend if backend forbids it.

  // Owner methods for managing join requests
  getPendingRequests(clubId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.joinRequestUrl}/club/${clubId}/pending`);
  }

  acceptJoinRequest(clubId: number, touristId: number): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.joinRequestUrl}/${clubId}/accept/${touristId}`, {});
  }

  rejectJoinRequest(clubId: number, touristId: number): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.joinRequestUrl}/${clubId}/reject/${touristId}`, {});
  }
}

export default ClubService;
