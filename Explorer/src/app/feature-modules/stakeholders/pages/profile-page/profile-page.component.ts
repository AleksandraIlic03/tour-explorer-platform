import { Component, OnInit } from '@angular/core';
import { ProfileService } from '../../services/profile.service';
import { ProfileDto } from '../../models/dtos/profile.dto';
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
          this.profile = data;
          this.statistics = data.statistics;
          
          if (data.profileImagePath) {
            this.profileImageUrl = this.profileService.getFullImageUrl(data.profileImagePath);
          } else if (data.profileImageBase64) {
            if (data.profileImageBase64.startsWith('data:')) {
              this.profileImageUrl = data.profileImageBase64;
            } else {
              this.profileImageUrl = 'data:image/png;base64,' + data.profileImageBase64;
            }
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
}
