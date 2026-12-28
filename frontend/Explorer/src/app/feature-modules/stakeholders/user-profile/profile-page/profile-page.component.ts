import { Component, OnInit } from '@angular/core';
import { ProfileService } from '../profile.service';
import { ProfileDto } from '../profile.dto';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { TouristStatisticsDto } from '../../models/dtos/tourist-statistics.dto';
import { AuthorStatisticsDto } from '../../models/dtos/author-statistics.dto';
import { ActivatedRoute } from '@angular/router';
import { FollowModalComponent } from '../follow-modal/follow-modal.component';
import { MatDialog } from '@angular/material/dialog';
import { Follower, Following } from '../../models/follower.model';
import { ProfileFollowingService } from '../../services/profile-following.service';
import { StreakService } from '../../services/streak.service';
import { BadgeService } from '../../services/badge.service';
import { PremiumService } from '../../services/premium.service';
import { Badge } from '../../models/badge.model';
import { UserBadge } from '../../models/user-badge.model';
import { forkJoin } from 'rxjs';
import { BadgeBrowserComponent } from '../../components/badge-browser/badge-browser.component';

@Component({
  selector: 'app-profile-page',
  templateUrl: './profile-page.component.html',
  styleUrls: ['./profile-page.component.css']
})
export class ProfilePageComponent implements OnInit {
  profile?: ProfileDto;
  statistics?: TouristStatisticsDto | AuthorStatisticsDto;
  isLoading = true;
  errorMessage = '';
  profileImageUrl?: string;
  publicView = false;
  currentUserId?: number;
  isFollowing: boolean;
  isAuthor = false;

  followers: Follower[] = [];
  following: Following[] = [];
  badges: Badge[] = [];
  isPremiumUser = false;

  constructor(
    private profileService: ProfileService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private dialog: MatDialog,
    private followService: ProfileFollowingService,
    private streakService: StreakService,
    private badgeService: BadgeService,
    private premiumService: PremiumService
  ) { }
ngOnInit(): void {
  this.publicView = this.route.snapshot.data['publicView'] || false;
  this.currentUserId = this.authService.user$.value?.id;

  const user = this.authService.user$.value;

  if (this.publicView) {
    const userId = Number(this.route.snapshot.paramMap.get('id'));
    if (userId) {
      this.loadPublicProfile(userId);
    } else if (userId === 0) {
      this.errorMessage = 'This profile is not public for you.';
      this.isLoading = false;
    } else {
      this.errorMessage = 'Failed to load public profile.';
      this.isLoading = false;
    }
  } else if (user && user.id) {
    this.loadMyProfile(user.id);
  } else {
    this.errorMessage = 'User not logged in.';
    this.isLoading = false;
  }
}

  private loadMyProfile(userId: number) {
    this.profileService.getProfile(userId).subscribe({
      next: (data: ProfileDto) => this.handleProfileData(data),
      error: () => {
        this.errorMessage = 'Failed to load profile. Please try again.';
        this.isLoading = false;
      }
    });
  }

  private loadPublicProfile(userId: number) {
    this.profileService.getPublicProfile(userId).subscribe({
      next: (data: ProfileDto) => {
        this.handleProfileData(data);
        if(this.currentUserId)
          this.followService.isFollowing(this.currentUserId, data.id).subscribe({
            next: (res) => this.isFollowing = res
          });
      },
      error: () => {
        this.errorMessage = 'This profile is not public for you.';
        this.isLoading = false;
      }
    });
  }

  private handleProfileData(data: ProfileDto) {
    this.profile = data;
    // Prikaži odgovarajuću statistiku na osnovu uloge korisnika
    const userRole = this.authService.user$.value?.role;
    if (userRole === 'author' && data.authorStatistics) {
      this.statistics = data.authorStatistics;
    } else {
      this.statistics = data.statistics;
    }

    if (!this.publicView && this.authService.user$.value?.role === 'tourist') {
      this.streakService.getMyStreak().subscribe({
        next: (streak) => {
          if (this.profile) {
            this.profile.streak = streak;
          }
        },
        error: (err) => console.error('Could not load streak', err)
      });
    }

    this.loadFollowers(this.profile.id);
    this.loadFollowing(this.profile.id);
    this.loadBadges(this.profile.id);
    this.loadPremiumStatus(this.profile.id);

    if (data.profileImagePath) {
      this.profileImageUrl = this.profileService.getFullImageUrl(data.profileImagePath);
    } else if (data.profileImageBase64) {
      this.profileImageUrl = data.profileImageBase64.startsWith('data:')
        ? data.profileImageBase64
        : 'data:image/png;base64,' + data.profileImageBase64;
    }

    this.isLoading = false;
  }

  public onFollowListClick(isFollowers: boolean) {
    this.dialog.open(FollowModalComponent, { 
      data: { 
        profileId: this.profile!.id,
        isFollowers: isFollowers,
        followers: this.followers,
        following: this.following
    }}).afterClosed().subscribe(() => {
      this.loadFollowers(this.profile!.id);
      this.loadFollowers(this.profile!.id);
    });
  }

  loadFollowers(profileId: number): void {
    this.followService.getFollowers(profileId).subscribe({
      next: (data) => { this.followers = data; },
      error: (err) => { console.error(err); },
    });
  }

  loadFollowing(profileId: number): void {
  this.followService.getFollowing(profileId).subscribe({
      next: (data) => { this.following = data; },
      error: (err) => { console.error(err); },
    });
  }

  formatFollowers(count: number): string {
    if (count < 1_000) return count.toString();

    if (count < 10_000) return `${(count / 1_000).toFixed(1).replace(".0", "")}K`;

    if (count < 1_000_000) return `${Math.floor(count / 1_000)}K`;

    if (count < 10_000_000) return `${(count / 1_000_000).toFixed(1).replace(".0", "")}M`;

    if (count < 1_000_000_000) return `${Math.floor(count / 1_000_000)}M`;

    return `${(count / 1_000_000_000).toFixed(1).replace(".0", "")}B`;
  }

  onFollowClick(): void {
    if(this.profile && this.currentUserId)
      this.followService.follow(this.currentUserId, this.profile.id).subscribe({
        next: () => {
          this.loadFollowers(this.profile!.id);
          this.isFollowing = true;
        },
        error: (err) => console.error(err)
      })
  }

  onUnfollowClick(): void {
    if(this.currentUserId && this.profile)
    this.followService.unfollow(this.currentUserId, this.profile.id).subscribe({
      next: () => {
        this.loadFollowers(this.profile!.id);
        this.isFollowing = false;
      },
      error: (err) => console.error(err)
    })
  }

  getXpPercentage(): number {
    if (!this.profile) return 0;
    const totalXpForLevel = this.profile.experiencePoints + this.profile.xpForNextLevel;
    return (this.profile.experiencePoints / totalXpForLevel) * 100;
  }

  loadBadges(userId: number): void {
    this.badgeService.getUserBestBadges(userId).subscribe({
      next: (userBadges: UserBadge[]) => {
        this.badges = userBadges
          .filter(ub => ub.badge)
          .map(ub => ub.badge!);
      },
      error: (err) => { console.error('Error loading user badges:', err); }
    });
  }

  loadPremiumStatus(userId: number): void {
    this.premiumService.batchGetStatus([userId]).subscribe({
      next: (statusMap) => {
        this.isPremiumUser = statusMap.get(userId) || false;
      },
      error: (err) => {
        console.error('Error loading premium status:', err);
      }
    });
  }

  getBadgeImageUrl(badge: Badge): string {
    return this.badgeService.getFullImageUrl(badge.imagePath);
  }

  openBadgeBrowser(): void {
    this.dialog.open(BadgeBrowserComponent, {
      width: '900px',
      maxWidth: '95vw',
      maxHeight: '90vh'
    });
  }

  // Helper metode za type guard
  isTouristStatistics(stats: TouristStatisticsDto | AuthorStatisticsDto): stats is TouristStatisticsDto {
    return (stats as TouristStatisticsDto).purchasedToursCount !== undefined;
  }

  isAuthorStatistics(stats: TouristStatisticsDto | AuthorStatisticsDto): stats is AuthorStatisticsDto {
    return (stats as AuthorStatisticsDto).publishedToursCount !== undefined;
  }
}
