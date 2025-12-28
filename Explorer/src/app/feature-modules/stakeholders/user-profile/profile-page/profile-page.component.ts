import { Component, OnInit } from '@angular/core';
import { ProfileService } from '../profile.service';
import { ProfileDto } from '../profile.dto';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { TouristStatisticsDto } from '../../models/dtos/tourist-statistics.dto';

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

  constructor(
    private profileService: ProfileService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    const user = this.authService.user$.value;
    if (user && user.id) {
      this.profileService.getProfile(user.id).subscribe({
        next: (data) => {
          console.log('Profile data received:', data);
          this.profile = data;
          this.statistics = data.statistics;
          
          console.log('profileImagePath:', data.profileImagePath);
          console.log('profileImageBase64:', data.profileImageBase64);
          
          if (data.profileImagePath) {
            this.profileImageUrl = this.profileService.getFullImageUrl(data.profileImagePath);
            console.log('Constructed profileImageUrl:', this.profileImageUrl);
          } else if (data.profileImageBase64) {
            if (data.profileImageBase64.startsWith('data:')) {
              this.profileImageUrl = data.profileImageBase64;
            } else {
              this.profileImageUrl = 'data:image/png;base64,' + data.profileImageBase64;
            }
            console.log('Using base64 profileImageUrl');
          }
          
          this.isLoading = false;
        },
        error: (err) => {
          this.errorMessage = 'Failed to load profile. Please try again.';
          this.isLoading = false;
        }
      });
    }
  }

  getXpPercentage(): number {
    if (!this.profile) return 0;
    const totalXpForLevel = this.profile.experiencePoints + this.profile.xpForNextLevel;
    return (this.profile.experiencePoints / totalXpForLevel) * 100;
  }
}
