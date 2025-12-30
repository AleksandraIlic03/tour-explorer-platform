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

    const challengeData: Challenge = {
      ...this.challengeForm.value,
      id: this.isEditMode ? this.challengeId : undefined
    };

    const request = this.isEditMode
      ? this.challengeService.update(challengeData)
      : this.challengeService.create(challengeData);

    request.subscribe({
      next: () => {
        this.router.navigate(['/administration/challenges']);
      },
      error: (err) => {
        console.error('Error saving challenge:', err);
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
