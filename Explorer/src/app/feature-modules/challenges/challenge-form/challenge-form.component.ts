import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Challenge, ChallengeStatus, ChallengeType } from '../challenge.model';
import { ChallengeService } from '../challenge.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { last } from 'rxjs';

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
  isTourist: boolean = false;
  userLevel: number = 0;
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
    private authService: AuthService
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
  }

  ngOnInit(): void {
    this.challengeId = this.route.snapshot.params['id'];
    this.isEditMode = !!this.challengeId;

    this.authService.user$.subscribe(user => {
      if (!user) return;
      
      this.isTourist = user.role?.toLowerCase() === 'tourist';
      this.userLevel = (user as any).level || 0;
      this.isLevelTooLow = this.isTourist && this.userLevel < 10;

      if (this.isLevelTooLow || this.isPending) {
        this.challengeForm.disable();
      } else if (this.isTourist) {
        this.challengeForm.get('status')?.disable();
      }
      this.userLoaded = true;

      if (this.isEditMode) {
        this.loadChallenge();
      }
    });

  }



  loadChallenge(): void {
    if (!this.challengeId) return;  
    let dataSource$: import('rxjs').Observable<any>;

    if (this.isTourist) {
      dataSource$ = this.challengeService.getMyChallenges();
    } else {
      dataSource$ = this.challengeService.getAll(0, 100);
    }

    dataSource$.subscribe({
      next: (result: any) => {
        const challenges: Challenge[] = this.isTourist ? result : result.results;
        const challenge = challenges.find(c => c.id == this.challengeId);
        
        if (challenge) {
          this.challengeForm.patchValue(challenge);
          
          if (this.isPending || this.isLevelTooLow) {
            this.challengeForm.disable();
          }
          
          if (challenge.latitude && challenge.longitude) {
            this.showMap = true;
          }
        } else {
          console.warn('Challenge not found');
        }
      },
      error: (err: any) => {
        console.error('Error loading challenge:', err);
      }
    });
  }

  onApprove(): void {
    if (this.challengeId) {
      this.challengeService.approve(this.challengeId).subscribe({
        next: () => this.router.navigate(['/administration/challenge']),
        error: (err) => console.error('Error approving:', err)
      });
    }
  }

  onReject(): void {
    if (this.challengeId) {
      this.challengeService.reject(this.challengeId).subscribe({
        next: () => this.router.navigate(['/administration/challenge']),
        error: (err) => console.error('Error rejecting:', err)
      });
    }
  }


  onSubmit(): void {
    if (this.challengeForm.invalid) return;
    const formValue = this.challengeForm.getRawValue();
    
    if (this.isTourist) {
      formValue.status = 1;
    }

    let request$;

    if (this.isEditMode) {
      if (this.isTourist) {
        request$ = this.challengeService.updateChallengeByTourist({ ...formValue, id: this.challengeId });
      } else {
        request$ = this.challengeService.update({ ...formValue, id: this.challengeId });
      }
    } else {
      if (this.isTourist) {
        request$ = this.challengeService.createChallengeByTourist(formValue);
      } else {
        request$ = this.challengeService.create(formValue);
      }
    }

    request$.subscribe({
      next: () => {
        const path = this.isTourist ? '/tourist/challenges' : '/administration/challenge';
        this.router.navigate([path]);
      },
      error: (err) => {
        console.error('Greška pri čuvanju:', err);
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
