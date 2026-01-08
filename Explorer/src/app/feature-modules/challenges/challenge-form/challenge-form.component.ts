import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Challenge, ChallengeStatus, ChallengeType } from '../challenge.model';
import { ChallengeService } from '../challenge.service';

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

  statuses = [
    { value: ChallengeStatus.Draft, label: 'Draft' },
    { value: ChallengeStatus.Active, label: 'Active' },
    { value: ChallengeStatus.Archived, label: 'Archived' }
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
    private route: ActivatedRoute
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

    // Subscribe to lat/lng changes to update map marker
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
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.challengeId = +params['id'];
        this.loadChallenge();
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

  removeImage(): void {
    this.imagePreview = undefined;
    this.selectedFile = undefined;
    this.existingImageUrl = undefined;
  }

  onTypeChange(type: ChallengeType): void {
    // Reset image kada se promeni tip
    if (type !== ChallengeType.Location) {
      this.removeImage();
    }
  }

  isImageRequired(): boolean {
    return this.challengeForm.get('type')?.value === ChallengeType.Location;
  }

  hasImageForNonLocation(): boolean {
    const type = this.challengeForm.get('type')?.value;
    return type !== ChallengeType.Location && (!!this.selectedFile || !!this.existingImageUrl);
  }

  loadChallenge(): void {
    if (this.challengeId) {
      // Since backend doesn't have GetById, we'll need to get it from the list
      // or you can add GetById to backend later
      this.challengeService.getAll(0, 100).subscribe({
        next: (result) => {
          const challenge = result.results.find(c => c.id === this.challengeId);
          if (challenge) {
            this.challengeForm.patchValue({
              name: challenge.name,
              description: challenge.description,
              latitude: challenge.latitude,
              longitude: challenge.longitude,
              experiencePoints: challenge.experiencePoints,
              status: challenge.status,
              type: challenge.type
            });

            // Učitaj postojeću sliku ako postoji
            if (challenge.imageUrl) {
              this.existingImageUrl = challenge.imageUrl;
              this.imagePreview = this.challengeService.getFullImageUrl(challenge.imageUrl);
            }
          }
        },
        error: (err) => {
          console.error('Error loading challenge:', err);
        }
      });
    }
  }

  onSubmit(): void {
    if (this.challengeForm.invalid) {
      Object.keys(this.challengeForm.controls).forEach(key => {
        this.challengeForm.get(key)?.markAsTouched();
      });
      return;
    }

    // Validacija slike za Location challenge
    const type = this.challengeForm.get('type')?.value;
    if (type === ChallengeType.Location) {
      if (!this.selectedFile && !this.existingImageUrl) {
        alert('Image is required for Location challenges!');
        return;
      }
    } else {
      if (this.selectedFile || this.existingImageUrl) {
        alert('Images are only allowed for Location challenges!');
        return;
      }
    }

    const formData = new FormData();
    formData.append('Name', this.challengeForm.value.name || '');
    formData.append('Description', this.challengeForm.value.description || '');
    formData.append('Latitude', this.challengeForm.value.latitude?.toString() || '0');
    formData.append('Longitude', this.challengeForm.value.longitude?.toString() || '0');
    formData.append('ExperiencePoints', this.challengeForm.value.experiencePoints?.toString() || '0');
    formData.append('Status', this.challengeForm.value.status || ChallengeStatus.Draft);
    formData.append('Type', this.challengeForm.value.type || ChallengeType.Misc);

    if (this.challengeForm.value.requiredParticipants) {
      formData.append('RequiredParticipants', this.challengeForm.value.requiredParticipants.toString());
    }
    if (this.challengeForm.value.radiusInMeters) {
      formData.append('RadiusInMeters', this.challengeForm.value.radiusInMeters.toString());
    }

    // Dodaj sliku ako je izabrana
    if (this.selectedFile) {
      formData.append('Image', this.selectedFile, this.selectedFile.name);
    }

    const request = this.isEditMode && this.challengeId
      ? this.challengeService.updateWithFormData(this.challengeId, formData)
      : this.challengeService.createWithFormData(formData);

    request.subscribe({
      next: () => {
        this.router.navigate(['/administration/challenges']);
      },
      error: (err) => {
        console.error('Error saving challenge:', err);
        alert('Error saving challenge. Please try again.');
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/administration/challenges']);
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
