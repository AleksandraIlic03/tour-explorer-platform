import { Component, OnInit } from '@angular/core';
import { ProfileService } from '../../services/profile.service';
import { ProfileDto } from '../../dtos/profile.dto';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

@Component({
  selector: 'app-profile-page',
  templateUrl: './profile-page.component.html',
  styleUrls: ['./profile-page.component.css'] // ← Dodaj ovu liniju
})
export class ProfilePageComponent implements OnInit {
  profile?: ProfileDto;
  isLoading = true;
  errorMessage = '';

  constructor(
    private profileService: ProfileService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const user = this.authService.user$.value;
    if (user && user.id) {
      this.profileService.getProfile(user.id).subscribe({
        next: (data) => {
          this.profile = data;
          this.isLoading = false;
        },
        error: (err) => {
          console.error(err);
          this.errorMessage = 'Failed to load profile. Please try again.';
          this.isLoading = false;
        }
      });
    }
  }
}