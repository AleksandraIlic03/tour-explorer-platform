import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Challenge, ChallengeStatus, ChallengeType } from '../challenge.model';
import { ChallengeService } from '../challenge.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { ProfileService } from 'src/app/feature-modules/stakeholders/user-profile/profile.service'
@Component({
  selector: 'app-challenge-form',
  templateUrl: './challenge-form.component.html',
  styleUrls: ['./challenge-form.component.css']
})
export class ChallengeFormComponent implements OnInit {
  challengeForm: FormGroup;
  isEditMode: boolean = false;
  challengeId?: number;
  showMap: boolean = false;
  selectedFile?: File;
  imagePreview?: string;
  existingImageUrl?: string;
  isTourist: boolean = false;
  userLevel: number = 10;
  userLoaded: boolean = false;
  isLevelTooLow: boolean = false;

  statuses = [
    { value: ChallengeStatus.Draft, label: 'Draft' },
    { value: ChallengeStatus.Active, label: 'Active' },
    { value: ChallengeStatus.Archived, label: 'Archived' },
    { value: ChallengeStatus.Pending, label: 'Pending'}
  ];

  types = [
    { value: ChallengeType.Social, label: 'Social' },
    { value: ChallengeType.Location, label: 'Location' },
    { value: ChallengeType.Misc, label: 'Miscellaneous' }
  ];

  constructor(
    private fb: FormBuilder,
    private challengeService: ChallengeService,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService,
    private profileService: ProfileService
  ) {
    this.challengeForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(200)]],
      description: ['', [Validators.required, Validators.maxLength(1000)]],
      latitude: [45.2671, [Validators.required, Validators.min(-90), Validators.max(90)]],
      longitude: [19.8335, [Validators.required, Validators.min(-180), Validators.max(180)]],
      experiencePoints: [0, [Validators.required, Validators.min(0)]],
      status: [ChallengeStatus.Draft, Validators.required],
      type: [ChallengeType.Location, Validators.required],
      requiredParticipants: [null],
      radiusInMeters: [null]
    });

    this.challengeForm.get('latitude')?.valueChanges.subscribe(() => {
      this.updateMapFromForm();
    });
    this.challengeForm.get('longitude')?.valueChanges.subscribe(() => {
      this.updateMapFromForm();
    });

    // Subscribe to type changes to handle image requirement
    this.challengeForm.get('type')?.valueChanges.subscribe((type) => {
      this.onTypeChange(type);
    });
  }
  
    

  ngOnInit(): void {
    this.challengeId = this.route.snapshot.params['id'];
    this.isEditMode = !!this.challengeId;

    this.authService.user$.subscribe(user => {
    if (!user) return;

    this.isTourist = user.role?.toLowerCase() === 'tourist';

    if (this.isTourist) {
      this.profileService.getProfile(user.id).subscribe({
        next: profile => {
          this.userLevel = profile.level;
          this.isLevelTooLow = this.userLevel < 10;
          this.userLoaded = true;

          this.challengeForm.enable();

          if (this.isLevelTooLow) {
            this.challengeForm.disable();
          } else if (this.isEditMode) {
            this.loadChallenge();
          } else {
            this.challengeForm.get('status')?.disable();
          }
        },
        error: err => {
          console.error('Error loading profile:', err);
          this.userLoaded = true;
          this.challengeForm.disable();
        }
      });
    } else {
      this.isLevelTooLow = false;
      this.userLoaded = true;
      this.challengeForm.enable();

      if (this.isEditMode) {
        this.loadChallenge();
      }
      }
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    
    if (input.files && input.files[0]) {
      this.selectedFile = input.files[0];
      const reader = new FileReader();
      
      reader.onload = (e: ProgressEvent<FileReader>) => {
        if (e.target && e.target.result) {
          this.imagePreview = e.target.result as string;
        }
      };
      
      reader.readAsDataURL(this.selectedFile);
    }
  }

  onTypeChange(type: ChallengeType): void {
    // Reset image kada se promeni tip
    if (type !== ChallengeType.Location) {
      this.removeImage();
    }
  }

  removeImage(): void {
    this.imagePreview = undefined;
    this.selectedFile = undefined;
    this.existingImageUrl = undefined;
  }

  isImageRequired(): boolean {
    return this.challengeForm.get('type')?.value === ChallengeType.Location;
  }

  hasImageForNonLocation(): boolean {
    const type = this.challengeForm.get('type')?.value;
    return type !== ChallengeType.Location && (!!this.selectedFile || !!this.existingImageUrl);
  }

  loadChallenge(): void {
    if (!this.challengeId) return;

    let dataSource$ = this.isTourist 
      ? this.challengeService.getMyChallenges() 
      : this.challengeService.getAll(0, 100) as import('rxjs').Observable<any>;

    dataSource$.subscribe({
      next: (result: any) => {
        const challenges: Challenge[] = this.isTourist ? result : result.results;
        const challenge = challenges.find(c => c.id == this.challengeId);

        if (challenge) {
          this.challengeForm.patchValue(challenge);

          if (this.isLevelTooLow) {
            this.challengeForm.disable();
          } else if (this.isTourist && challenge.status === ChallengeStatus.Pending) {
            this.challengeForm.disable();
          } else if (this.isTourist) {
            this.challengeForm.get('status')?.disable();
          }

          if (challenge.latitude && challenge.longitude) {
            this.showMap = true;
          }
        }
      }
    });
  }



onApprove(): void {
  if (!this.challengeId) return;

  this.challengeService.approve(this.challengeId).subscribe({
    next: () => {
      // Uvek ide na administration/challenges
      this.router.navigate(['/administration/challenges']);
    },
    error: (err) => console.error('Error approving:', err)
  });
}

onReject(): void {
  if (!this.challengeId) return;

  this.challengeService.reject(this.challengeId).subscribe({
    next: () => {
      // Uvek ide na administration/challenges
      this.router.navigate(['/administration/challenges']);
    },
    error: (err) => console.error('Error rejecting:', err)
  });
}

  onSubmit(): void {
    if (this.challengeForm.invalid) {
      Object.keys(this.challengeForm.controls).forEach(key => {
        this.challengeForm.get(key)?.markAsTouched();
      });
      return;
    }

    const challengeData: Challenge = {
      ...this.challengeForm.value,
      id: this.isEditMode ? this.challengeId : undefined
    };

    const request = this.isEditMode
      ? this.challengeService.update(challengeData)
      : this.challengeService.create(challengeData);

    request.subscribe({
      next: () => {
        const path = this.isTourist ? '/tourist/challenges' : '/administration/challenge';
        this.router.navigate([path]);
      },
      error: (err) => {
        console.error('Error saving challenge:', err);
        alert('Error saving challenge. Please try again.');
      }
    });
  }
  
  get isPending(): boolean {
    return this.challengeForm.get('status')?.value === ChallengeStatus.Pending;
  }

  onCancel(): void {
    const path = this.isTourist ? '/tourist/challenges' : '/administration/challenge';
    this.router.navigate([path]);
  }

  toggleMap(): void {
    this.showMap = !this.showMap;
  }

  onLocationSelected(location: { latitude: number, longitude: number }): void {
    this.challengeForm.patchValue({
      latitude: location.latitude,
      longitude: location.longitude
    }, { emitEvent: false });
  }

  private updateMapFromForm(): void {
    // This will be handled by the map component through initialLocation binding
  }

  get currentLocation(): { latitude: number, longitude: number } | undefined {
    const lat = this.challengeForm.get('latitude')?.value;
    const lng = this.challengeForm.get('longitude')?.value;
    if (lat !== null && lat !== undefined && lng !== null && lng !== undefined) {
      return { latitude: lat, longitude: lng };
    }
    return undefined;
  }
}
