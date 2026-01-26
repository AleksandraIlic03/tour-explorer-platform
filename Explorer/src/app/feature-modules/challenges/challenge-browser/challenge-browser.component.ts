import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Challenge } from '../challenge.model';
import { ChallengeService } from '../challenge.service';
import { ChallengeExecution } from '../challenge-execution.model';
import { interval, Subscription } from 'rxjs';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { ProfileService } from '../../stakeholders/user-profile/profile.service';

@Component({
  selector: 'app-challenge-browser',
  templateUrl: './challenge-browser.component.html',
  styleUrls: ['./challenge-browser.component.css']
})
export class ChallengeBrowserComponent implements OnInit, OnDestroy {
  challenges: Challenge[] = [];
  selectedChallenge?: Challenge;
  userLocation?: { latitude: number; longitude: number };
  showActivationModal = false;
  challengeToActivate?: Challenge;
  initialLocation?: { latitude: number; longitude: number };
  activeExecution?: ChallengeExecution | null;
  remainingTime: number = 0;
  private timerSubscription?: Subscription;
  private readonly ABANDON_TIME_MS = 15 * 60 * 1000; // 15 minutes
  userLevel: number = 0;


  constructor(
    private challengeService: ChallengeService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private authService: AuthService,
    private profileService: ProfileService
  ) { }

  ngOnInit(): void {
    // Reset state when component initializes
    this.challenges = [];
    this.selectedChallenge = undefined;
    this.userLocation = undefined;
    this.showActivationModal = false;
    this.challengeToActivate = undefined;
    
    // Get user level from profile
    this.authService.user$.subscribe(user => {
      if (user) {
        this.profileService.getProfile(user.id).subscribe({
          next: (profile) => {
            this.userLevel = profile.level || 0;
            this.cdr.detectChanges();
          },
          error: (err) => {
            console.error('Error loading user profile:', err);
            this.userLevel = 0;
          }
        });
      }
    });
    
    setTimeout(() => {
      this.initialLocation = {
        latitude: 44.8178,
        longitude: 20.4051
      };
      this.loadChallenges();
      this.checkActiveExecution();
      this.cdr.detectChanges();
    }, 50);
  }

  ngOnDestroy(): void {
    // Clean up component state
    this.challenges = [];
    this.selectedChallenge = undefined;
    this.userLocation = undefined;
    this.initialLocation = undefined;
    this.stopTimer();
  }

  checkActiveExecution(): void {
    this.challengeService.getActiveExecution().subscribe({
      next: (execution) => {
        if (execution && execution.status === 'InProgress') {
          this.activeExecution = execution;
          this.startTimer();
        } else {
          this.activeExecution = null;
        }
      },
      error: (err) => {
        this.activeExecution = null;
      }
    });
  }

  startTimer(): void {
    if (!this.activeExecution?.startedAt) return;

    this.stopTimer();

    const startTime = new Date(this.activeExecution.startedAt).getTime();
    
    this.timerSubscription = interval(1000).subscribe(() => {
      const now = Date.now();
      const elapsed = now - startTime;
      const remaining = this.ABANDON_TIME_MS - elapsed;

      if (remaining <= 0) {
        this.abandonExpiredChallenge();
      } else {
        this.remainingTime = Math.floor(remaining / 1000);
        this.cdr.detectChanges();
      }
    });
  }

  stopTimer(): void {
    if (this.timerSubscription) {
      this.timerSubscription.unsubscribe();
      this.timerSubscription = undefined;
    }
  }

  abandonExpiredChallenge(): void {
    if (!this.activeExecution?.id) return;

    this.challengeService.abandonChallenge(this.activeExecution.id).subscribe({
      next: () => {
        this.activeExecution = null;
        this.remainingTime = 0;
        this.stopTimer();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error abandoning expired challenge:', err);
      }
    });
  }

  continueChallenge(): void {
    if (!this.activeExecution?.challengeId) return;

    this.stopTimer();
    this.router.navigate(['/challenge-execution', this.activeExecution.id]);
  }

  formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  getChallengeTypeIcon(type: string): string {
    switch (type) {
      case 'Social':
        return 'people';
      case 'Location':
        return 'place';
      case 'Misc':
        return 'category';
      default:
        return 'star';
    }
  }

  loadChallenges(): void {
    this.challengeService.getAllForTourist().subscribe({
      next: (challenges) => {
        this.challenges = challenges;
      },
      error: (err) => {
      }
    });
  }

  onMarkerClicked(challenge: Challenge): void {
    this.selectedChallenge = challenge;
  }

  closeInfo(): void {
    this.selectedChallenge = undefined;
  }

  onLocationSelected(location: { latitude: number; longitude: number }): void {
    this.userLocation = location;
    this.checkNearbyActivatableChallenges();
  }

  checkNearbyActivatableChallenges(): void {
    if (!this.userLocation) return;

    for (const challenge of this.challenges) {
      const distance = this.calculateDistance(
        this.userLocation.latitude,
        this.userLocation.longitude,
        challenge.latitude,
        challenge.longitude
      );

      const activationLimit = challenge.radiusInMeters || 20;

      if (distance <= activationLimit) {
        this.challengeToActivate = challenge;
        this.showActivationModal = true;
        break;
      }
    }
  }

  calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
  }

  startChallenge(): void {
    if (!this.challengeToActivate || !this.challengeToActivate.id) return;

    const challengeId = this.challengeToActivate.id;
    this.closeActivationModal();

    this.challengeService.startChallenge(challengeId).subscribe({
      next: (execution) => {
        console.log('Challenge started successfully', execution);
        // Navigate with executionId and pass challengeId and userLocation in state
        this.router.navigate(['/challenges/execution', execution.id], {
          state: { 
            challengeId: execution.challengeId,
            userStartLocation: this.userLocation // Prosledi početnu lokaciju korisnika
          }
        });
      },
      error: (err) => {
        console.error('Error starting challenge:', err);
        // Fallback navigation if API fails
        this.router.navigate(['/challenges/browse']);
      }
    });
  }

  closeActivationModal(): void {
    this.showActivationModal = false;
    this.challengeToActivate = undefined;
  }

  canCreateChallenge(): boolean {
    return this.userLevel >= 10;
  }

  navigateToCreateChallenge(): void {
    this.router.navigate(['/tourist/challenges']);
  }
}
