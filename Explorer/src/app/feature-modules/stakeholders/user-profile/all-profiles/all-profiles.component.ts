import { ProfileMessageService } from '../../services/profile-message.service';
import { ProfileMessage } from '../../models/profile-message.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { PremiumService } from '../../services/premium.service';

import { forkJoin, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

import { Component } from '@angular/core';
import { OnInit } from '@angular/core';
import { ProfileService } from '../profile.service';
import { ProfileDto } from '../profile.dto';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { ViewChild } from '@angular/core';
import { MatPaginator, PageEvent } from '@angular/material/paginator';

@Component({
  selector: 'xp-all-profiles',
  templateUrl: './all-profiles.component.html',
  styleUrls: ['./all-profiles.component.css']
})
export class AllProfilesComponent implements OnInit {
  profiles: ProfileDto[] = [];
  displayedColumns: string[] = ['profileImage', 'name', 'surname', 'email', 'role'];
  totalCount = 0;
  pageSize = 10;
  pageIndex = 0;

  tabIndex = 0;
  lastMessageMap = new Map<number, ProfileMessage | null>();
  premiumStatusMap = new Map<number, boolean>();
  currentUserId!: number;
  isLoading = false;

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(
    private profileService: ProfileService, 
    private messageService: ProfileMessageService,
    private authService: AuthService,
    private premiumService: PremiumService
  ) { }

  ngOnInit(): void {
    this.currentUserId = this.authService.user$.value.id;
    this.loadFollowing();
  }

  onTabChange(index: number): void {
    this.tabIndex = index;

    if (index === 0) {
      this.loadFollowing(1, this.pageSize);
    } else {
      this.loadProfiles(1, this.pageSize);
    }
  }

  loadProfiles(page: number = 1, pageSize: number = 10): void {
    this.isLoading = true;
    this.profiles = [];
    this.lastMessageMap.clear();
    this.premiumStatusMap.clear();

    this.profileService.getAllProfiles(page, pageSize).subscribe(paged => {
      this.profiles = paged.results;
      this.totalCount = paged.totalCount;
      this.pageSize = pageSize;
      this.pageIndex = page - 1;
      this.loadPremiumStatuses();
      this.isLoading = false;
    });
  }

  loadFollowing(page: number = 1, pageSize: number = 10): void {
    this.isLoading = true;
    this.profiles = [];
    this.lastMessageMap.clear();
    this.premiumStatusMap.clear();

    this.profileService.getFollowingProfiles(page, pageSize).subscribe(paged => {
      const profiles = paged.results;
      this.totalCount = paged.totalCount;
      this.pageSize = pageSize;
      this.pageIndex = page - 1;

      if (!profiles.length) {
        this.profiles = [];
        this.isLoading = false;
        return;
      }

      this.sortFollowingByLastMessage(profiles);
    });
  }

  onPageChange(event: PageEvent): void {
    if (this.tabIndex === 0) {
      this.loadFollowing(event.pageIndex + 1, event.pageSize);
    } else {
      this.loadProfiles(event.pageIndex + 1, event.pageSize);
    }
  }

  getProfileImage(profile: ProfileDto): string {
    return this.profileService.getFullImageUrl(profile.profileImagePath || profile.profileImageBase64 || '');
  }

  private sortFollowingByLastMessage(profiles: ProfileDto[]): void {
    const requests = profiles.map(profile =>
      this.messageService.getMyMessages(profile.id!).pipe(
        map((messages: ProfileMessage[]) => {
          if (!messages || messages.length === 0) {
            return { profileId: profile.id!, lastDate: 0, lastMessage: null };
          }

          const last = messages.reduce((a, b) =>
            new Date(a.createdAt).getTime() > new Date(b.createdAt).getTime() ? a : b
          );

          return {
            profileId: profile.id!,
            lastDate: new Date(last.createdAt).getTime(),
            lastMessage: last
          };
        }),
        catchError(() =>
          of({ profileId: profile.id!, lastDate: 0, lastMessage: null })
        )
      )
    );

    forkJoin(requests).subscribe(results => {
      const lastDateMap = new Map<number, number>();
      this.lastMessageMap.clear();

      results.forEach(r => {
        lastDateMap.set(r.profileId, r.lastDate);
        this.lastMessageMap.set(r.profileId, r.lastMessage);
      });

      profiles.sort((a, b) => {
        const ta = lastDateMap.get(a.id!) ?? 0;
        const tb = lastDateMap.get(b.id!) ?? 0;
        return tb - ta; // najnoviji gore
      });

      this.profiles = profiles;
      this.loadPremiumStatuses();
      this.isLoading = false;
    });
  }

  private loadPremiumStatuses(): void {
    if (this.profiles.length === 0) return;
    
    const userIds = this.profiles.map(p => p.id).filter(id => id !== undefined) as number[];
    
    if (userIds.length === 0) return;

    this.premiumService.batchGetStatus(userIds).subscribe({
      next: (statusMap) => {
        this.premiumStatusMap = statusMap;
      },
      error: (err) => {
        console.error('Error loading premium statuses:', err);
      }
    });
  }

  isPremiumUser(userId: number | undefined): boolean {
    if (!userId) return false;
    return this.premiumStatusMap.get(userId) || false;
  }

  getLastMessagePreview(profileId: number | undefined): string {
    if (!profileId) return '';
    const msg = this.lastMessageMap.get(profileId);
    if (!msg) return '';

    const isMine = msg.authorId === this.currentUserId;
    const prefix = isMine ? 'You: ' : '';
    const content = msg.content || '';
    return prefix + (content.length > 50 ? content.slice(0, 50) + '…' : content);
  }

  getLastMessageTime(profileId: number | undefined): string {
    if (!profileId) return '';
    const msg = this.lastMessageMap.get(profileId);
    if (!msg) return '';
    return this.formatTime(msg.createdAt as any);
  }

  // ista logika kao u MessagesViewComponent
  private formatTime(date: Date | string): string {
    const messageDate = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - messageDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return messageDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
}
