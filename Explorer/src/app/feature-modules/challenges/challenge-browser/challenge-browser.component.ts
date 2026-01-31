import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Challenge } from '../challenge.model';
import { ChallengeService } from '../challenge.service';
import { PremiumService } from 'src/app/feature-modules/stakeholders/services/premium.service';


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
  isPremium = false;


  constructor(
    private challengeService: ChallengeService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private premiumService: PremiumService
  ) { }

  ngOnInit(): void {
    this.premiumService.getStatus().subscribe({
      next: s => this.isPremium = s,
      error: () => this.isPremium = false
    });
    console.log('ChallengeBrowserComponent ngOnInit');
    // Reset state when component initializes
    this.challenges = [];
    this.selectedChallenge = undefined;
    this.userLocation = undefined;
    this.showActivationModal = false;
    this.challengeToActivate = undefined;
    
    setTimeout(() => {
      this.initialLocation = {
        latitude: 44.8178,
        longitude: 20.4051
      };
      console.log('Initial location set:', this.initialLocation);
      this.loadChallenges();
      this.cdr.detectChanges();
    }, 50);
  }

  ngOnDestroy(): void {
    // Clean up component state
    this.challenges = [];
    this.selectedChallenge = undefined;
    this.userLocation = undefined;
    this.initialLocation = undefined;
  }

  loadChallenges(): void {
    console.log('Loading challenges...');
    this.challengeService.getAllForTourist().subscribe({
      next: (challenges) => {
        console.log('Challenges loaded:', challenges);
        this.challenges = challenges;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading challenges:', err);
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
}
