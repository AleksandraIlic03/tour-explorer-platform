import { Component, OnInit } from '@angular/core';
import { ProfileService } from '../profile.service';
import { ProfileDto } from '../profile.dto';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { TouristStatisticsDto } from '../../models/dtos/tourist-statistics.dto';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-profile-page',
  templateUrl: './profile-page.component.html',
  styleUrls: ['./profile-page.component.css']
})
export class ProfilePageComponent implements OnInit {
  profile?: ProfileDto;
  statistics?: TouristStatisticsDto;
  isLoading = true;
  errorMessage = '';
  profileImageUrl?: string;
  publicView = false;
  currentUserId?: number;

  constructor(
    private profileService: ProfileService,
    private authService: AuthService,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.publicView = this.route.snapshot.data['publicView'] || false;
    this.currentUserId = this.authService.user$.value?.id;

    if (this.publicView) {
      const userId = Number(this.route.snapshot.paramMap.get('id'));
      if (userId) {
        this.loadPublicProfile(userId);
      } else if(userId ===0){
        this.errorMessage = 'This profile is not public for you.';
        this.isLoading = false;
      } else {
        this.errorMessage = 'Failed to load public profile.';
        this.isLoading = false;
      }
    } else {
      const user = this.authService.user$.value;
      if (user && user.id) {
        this.loadMyProfile(user.id);
      } else {
        this.errorMessage = 'User not logged in.';
        this.isLoading = false;
      }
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
      next: (data: ProfileDto) => this.handleProfileData(data),
      error: () => {
        this.errorMessage = 'This profile is not public for you.';
        this.isLoading = false;
      }
    });
  }

  private handleProfileData(data: ProfileDto) {
    this.profile = data;
    this.statistics = data.statistics;

    if (data.profileImagePath) {
      this.profileImageUrl = this.profileService.getFullImageUrl(data.profileImagePath);
    } else if (data.profileImageBase64) {
      this.profileImageUrl = data.profileImageBase64.startsWith('data:')
        ? data.profileImageBase64
        : 'data:image/png;base64,' + data.profileImageBase64;
    }

    this.isLoading = false;
  }
}
