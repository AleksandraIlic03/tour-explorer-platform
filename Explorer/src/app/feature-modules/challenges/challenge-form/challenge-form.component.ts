import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Challenge, ChallengeStatus, ChallengeType } from '../challenge.model';
import { ChallengeService } from '../challenge.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { ProfileService } from 'src/app/feature-modules/stakeholders/user-profile/profile.service';
import { Observable } from 'rxjs';
import { ToastService } from 'src/app/shared/toasts/toast.service';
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
    { value: ChallengeType.Misc, label: 'Miscellaneous' },
    { value: ChallengeType.TimeBased, label: 'Time-Based' },
    { value: ChallengeType.Community, label: 'Community' }
  ];

  constructor(
    private fb: FormBuilder,
    private challengeService: ChallengeService,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService,
    private profileService: ProfileService,
    private toastService: ToastService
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
      radiusInMeters: [null],
      endChallenge: [null],
      dailyParticipantLimit: [null, [Validators.required, Validators.min(1)]]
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

  goBack(): void {
    if (this.isTourist) {
      this.router.navigate(['/tourist/challenges']);
    } else {
      this.router.navigate(['/administration/challenges']);
    }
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

    const endChallengeDateControl = this.challengeForm.get('endChallenge');
    const dailyParticipantLimitControl = this.challengeForm.get('dailyParticipantLimit');

    if (type === ChallengeType.TimeBased) {
      endChallengeDateControl?.setValidators([Validators.required, this.futureDateValidator()]);
    } else {
      endChallengeDateControl?.clearValidators();
      endChallengeDateControl?.setValue(null);
    }
    endChallengeDateControl?.updateValueAndValidity();

    if (type === ChallengeType.Community) {
      dailyParticipantLimitControl?.setValidators([Validators.required, Validators.min(1)]);
    } else {
      dailyParticipantLimitControl?.clearValidators();
      dailyParticipantLimitControl?.setValue(null);
    }
    dailyParticipantLimitControl?.updateValueAndValidity();
  }



  futureDateValidator(): any {
    return (control: FormControl) => {
      const value = control.value;
      if (!value) return null;

      const selectedDate = new Date(value);
      if (isNaN(selectedDate.getTime())) return { invalidDate: true };

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      return selectedDate < today ? { pastDate: true } : null;
    };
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

          // Load existing image
          if (challenge.imageUrl) {
            if (challenge.imageUrl.startsWith('data:')) {
              // Already Base64
              this.imagePreview = challenge.imageUrl;
            } else {
              // Relative URL - convert to full URL for preview
              this.existingImageUrl = this.challengeService.getFullImageUrl(challenge.imageUrl);
              this.imagePreview = this.existingImageUrl;
            }
          }

          if (this.isLevelTooLow) {
            this.challengeForm.disable();
          } else if (this.isTourist && challenge.status === ChallengeStatus.Pending) {
            this.challengeForm.disable();
          } else if (this.isTourist) {
            this.challengeForm.get('status')?.disable();
            // Disable Type and ExperiencePoints for tourists in edit mode
            if (this.isEditMode) {
              this.challengeForm.get('type')?.disable();
              this.challengeForm.get('experiencePoints')?.disable();
            }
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
    error: (err: any) => console.error('Error approving:', err)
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

    const currentType = this.challengeForm.get('type')?.value;

    // Clean up fields based on challenge type
    if (currentType === ChallengeType.Location) {
      // Location: keep image, remove radius and requiredParticipants
      this.challengeForm.patchValue({
        requiredParticipants: null,
        radiusInMeters: null
      });
    } else if (currentType === ChallengeType.Social) {
      // Social: keep radius and requiredParticipants, remove image
      this.removeImage();
    } else if (currentType === ChallengeType.Misc) {
      // Miscellaneous: remove all three (image, radius, requiredParticipants)
      this.removeImage();
      this.challengeForm.patchValue({
        requiredParticipants: null,
        radiusInMeters: null
      });
    } if (currentType === ChallengeType.TimeBased) {
      const endDate = this.challengeForm.get('endChallenge')?.value;
      if (!endDate) {
        alert('End date is required for Time-Based challenges.');
        return;
      }
      if (new Date(endDate) < new Date(new Date().setHours(0,0,0,0))) {
        alert('End date cannot be in the past.');
        return;
      }
    }
    else if (currentType === ChallengeType.Community) {
      this.challengeForm.get('dailyParticipantLimit')?.setValidators([Validators.required, Validators.min(1)]);
    } else {
      this.challengeForm.get('dailyParticipantLimit')?.clearValidators();
      this.challengeForm.get('dailyParticipantLimit')?.setValue(null);
    }
    this.challengeForm.get('dailyParticipantLimit')?.updateValueAndValidity();



    // Check if image is required but missing
    if (this.isImageRequired() && !this.selectedFile && !this.existingImageUrl) {
      this.toastService.error('Image is required for Location type challenges');
      return;
    }

    const formData = new FormData();
    
    // Add all form fields with PascalCase for backend DTO
    const formValue = this.challengeForm.getRawValue();
    
    // Map frontend camelCase to backend PascalCase
    const fieldMapping: { [key: string]: string } = {
      'name': 'Name',
      'description': 'Description',
      'latitude': 'Latitude',
      'longitude': 'Longitude',
      'experiencePoints': 'ExperiencePoints',
      'status': 'Status',
      'type': 'Type',
      'requiredParticipants': 'RequiredParticipants',
      'radiusInMeters': 'RadiusInMeters',
      'endChallenge': 'EndChallenge',
      'dailyParticipantLimit': 'DailyParticipantLimit'
    };

    Object.keys(formValue).forEach(key => {
      const value = formValue[key];
      const backendKey = fieldMapping[key] || key;
      if (value !== null && value !== undefined) {
        let stringValue = value.toString();
        if (value instanceof Date) {
          stringValue = value.toISOString();
        } else {
          stringValue = value.toString();
        }

        // Replace dot with comma for decimal numbers (European format)
        if (key === 'latitude' || key === 'longitude') {
          //stringValue = stringValue.replace('.', ',');
        }
        formData.append(backendKey, stringValue);
      }
    });

    // Add image file if selected (only for Location type)
    if (currentType === ChallengeType.Location && this.selectedFile) {
      formData.append('Image', this.selectedFile, this.selectedFile.name);
    }

    // Add ID for edit mode
    if (this.isEditMode && this.challengeId) {
      formData.append('Id', this.challengeId.toString());
    }

    let request: Observable<Challenge>;

    if (this.isTourist) {
      request = this.isEditMode
        ? this.challengeService.updateChallengeByTouristWithFormData(this.challengeId!, formData)
        : this.challengeService.createChallengeByTouristWithFormData(formData);
    } else {
      request = this.isEditMode
        ? this.challengeService.updateWithFormData(this.challengeId!, formData)
        : this.challengeService.createWithFormData(formData);
    }

    request.subscribe({
      next: () => {
        const successMessage = this.isEditMode 
          ? 'Challenge successfully updated' 
          : 'Challenge successfully created';
        this.toastService.success(successMessage);
        
        const path = this.isTourist ? '/tourist/challenges' : '/administration/challenge';
        this.router.navigate([path]);
      },
      error: (err) => {
        console.error('Error saving challenge:', err);
        this.toastService.error('Error saving challenge. Please try again');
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

  get showPending(): boolean {
    // Prikazuje pending samo ako je izazov Pending i trenutno je admin
    return this.isPending && !this.isTourist;
  }
}
