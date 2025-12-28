import { Component, OnInit } from '@angular/core';
import { ProfileService } from '../../services/profile.service';
import { ProfileDto } from '../../models/dtos/profile.dto';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-edit-profile-page',
  templateUrl: './edit-profile-page.component.html',
  styleUrls: ['./edit-profile-page.component.css']
})
export class EditProfilePageComponent implements OnInit {
  profileForm!: FormGroup;
  userId!: number;
  selectedFile?: File;
  imagePreview?: string;

  constructor(
    private fb: FormBuilder,
    private profileService: ProfileService,
    private authService: AuthService,
    public router: Router
  ) {}

 onFileSelected(event: Event): void {
  const input = event.target as HTMLInputElement;
  
  if (input.files && input.files[0]) {
    this.selectedFile = input.files[0];
    const reader = new FileReader();
    
    reader.onload = (e: ProgressEvent<FileReader>) => {
      if (e.target && e.target.result) {
        this.imagePreview = e.target.result as string;
        const base64 = (e.target.result as string).split(',')[1];
        this.profileForm.patchValue({ 
          profileImageBase64: base64
        });
      }
    };
    
    reader.readAsDataURL(this.selectedFile);
  }
}

  ngOnInit(): void {
    const user = this.authService.user$.value;
    if (!user || !user.id) return;

    this.userId = user.id;

    this.profileService.getProfile(this.userId).subscribe(profile => {
      if (profile.profileImageBase64) {
        this.imagePreview = 'data:image/jpeg;base64,' + profile.profileImageBase64;
      }

      this.profileForm = this.fb.group({
        name: [profile.name],
        surname: [profile.surname],
        email: [profile.email],
        biography: [profile.biography],
        motto: [profile.motto],
        profileImageBase64: [profile.profileImageBase64 || null]
      });
    });
  }

  save(): void {
    if (!this.profileForm.valid) return;

    const updatedProfile: ProfileDto = {
      ...this.profileForm.value,
      id: this.userId,
      // Konvertuj null u prazan string za biography i motto
      biography: this.profileForm.value.biography || '',
      motto: this.profileForm.value.motto || ''
    };

    this.profileService.updateProfile(updatedProfile).subscribe({
      next: () => this.router.navigate(['/profile']),
      error: err => console.error('Error updating profile:', err)
    });
  }

  public cancel(): void {
    this.router.navigate(['/profile']);
  }

  removeProfileImage(): void {
    this.imagePreview = undefined;
    this.selectedFile = undefined;
    this.profileForm.patchValue({ profileImageBase64: null });
  }
}