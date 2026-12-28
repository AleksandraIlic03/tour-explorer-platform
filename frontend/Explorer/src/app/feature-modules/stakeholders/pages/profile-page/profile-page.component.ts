import { Component, OnInit } from '@angular/core';
import { ProfileService } from '../../services/profile.service';
import { ProfileDto } from '../../models/dtos/profile.dto';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { TouristStatisticsDto } from '../../models/dtos/tourist-statistics.dto';
import { AuthorStatisticsDto } from '../../models/dtos/author-statistics.dto';

@Component({
  selector: 'app-profile-page',
  templateUrl: '../../user-profile/profile-page/profile-page.component.html',
  styleUrls: ['../../user-profile/profile-page/profile-page.component.css']
})
export class ProfilePageComponent implements OnInit {
  profile?: ProfileDto;
  statistics?: TouristStatisticsDto | AuthorStatisticsDto;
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
          // Prikaži odgovarajuću statistiku na osnovu uloge korisnika
          const userRole = this.authService.user$.value?.role;
          if (userRole === 'author' && data.authorStatistics) {
            this.statistics = data.authorStatistics;
          } else {
            this.statistics = data.statistics;
          }
          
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

  // Helper metode za type guard
  isTouristStatistics(stats: TouristStatisticsDto | AuthorStatisticsDto): stats is TouristStatisticsDto {
    return (stats as TouristStatisticsDto).purchasedToursCount !== undefined;
  }

  isAuthorStatistics(stats: TouristStatisticsDto | AuthorStatisticsDto): stats is AuthorStatisticsDto {
    return (stats as AuthorStatisticsDto).publishedToursCount !== undefined;
  }
}
