import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Challenge } from '../challenge.model';
import { ChallengeService } from '../challenge.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-challenge-browser',
  templateUrl: './challenge-browser.component.html',
  styleUrls: ['./challenge-browser.component.css']
})
export class ChallengeBrowserComponent implements OnInit {
  challenges: Challenge[] = [];
  selectedChallenge?: Challenge;
  userLocation?: { latitude: number; longitude: number };
  showActivationModal = false;
  challengeToActivate?: Challenge;
  initialLocation?: { latitude: number; longitude: number };
  readonly ACTIVATION_RADIUS = 20; // meters

  constructor(
    private challengeService: ChallengeService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.initialLocation = {
      latitude: 44.8178,
      longitude: 20.4051
    };
    this.loadChallenges();
  }

  loadChallenges(): void {
    forkJoin({
      allChallenges: this.challengeService.getAllForTourist(),
      activeChallenges: this.challengeService.getTouristActiveChallenges()
    }).subscribe({
      next: (result) => {
        const activeChallengeIds = result.activeChallenges.map(execution => execution.challengeId);
        this.challenges = result.allChallenges.filter(challenge => 
          !activeChallengeIds.includes(challenge.id!)
        );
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

      if (distance <= this.ACTIVATION_RADIUS) {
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
        // Navigate with executionId and pass challengeId in state
        this.router.navigate(['/challenges/execution', execution.id], {
          state: { challengeId: execution.challengeId }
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
